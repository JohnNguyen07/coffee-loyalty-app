import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdmin, verifyPosStaff } from '@/lib/auth-utils';
import {
  CUP_QR_EXPIRY_HOURS,
  buildCupQrScanUrl,
  extractPosOrderMetadata,
  generateCupQrTokenCode,
} from '@/lib/pos/domain';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const noCacheHeaders = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

interface OrderCupTraceInfo {
  orderCode: string;
  cupIndex: number;
  totalCups: number;
  productName: string;
  sizeLabel: string;
  optionsSummary: string;
}

// GET /api/admin/qr — List QR tokens with order/cup & single-account traceability
export async function GET(request: NextRequest) {
  try {
    const staff = await verifyPosStaff();
    const admin = staff || (await verifyAdmin());
    if (!admin || (staff && staff.staffRole === 'INVENTORY_STAFF')) {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const adminClient = createAdminClient();
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get('status') || 'ALL').toUpperCase();
    const search = (searchParams.get('search') || '').trim().toLowerCase();
    const page = Math.max(parseInt(searchParams.get('page') || '1', 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '150', 10) || 150, 1), 300);

    let rawTokens: any[] = [];
    const primaryRes = await adminClient
      .from('qr_tokens')
      .select('*, scanner:users!qr_tokens_scanned_by_fkey(id, full_name, phone, email)')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (!primaryRes.error && primaryRes.data) {
      rawTokens = primaryRes.data;
    } else {
      const fallbackRes = await adminClient
        .from('qr_tokens')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      rawTokens = fallbackRes.data || [];

      const scannerIds = Array.from(
        new Set(rawTokens.map((t) => t.scanned_by).filter((v): v is string => typeof v === 'string' && v.length > 0))
      );
      if (scannerIds.length > 0) {
        const { data: usersData } = await adminClient
          .from('users')
          .select('id, full_name, phone, email')
          .in('id', scannerIds);
        const userMap = new Map<string, any>();
        for (const u of usersData || []) {
          userMap.set(u.id, u);
        }
        rawTokens = rawTokens.map((t) => ({
          ...t,
          scanner: t.scanned_by ? userMap.get(t.scanned_by) || null : null,
        }));
      }
    }

    // Build cup-info map from recent orders metadata (works even before migration 0014)
    const cupMap = new Map<string, OrderCupTraceInfo>();
    const { data: recentOrders } = await adminClient
      .from('orders')
      .select('id, order_code, note, created_at')
      .order('created_at', { ascending: false })
      .limit(300);

    for (const o of recentOrders || []) {
      const meta = extractPosOrderMetadata(o as Record<string, unknown>);
      const orderCode = String(o.order_code || '');
      for (const cup of meta.cupQrTokens || []) {
        if (cup.code) {
          cupMap.set(cup.code, {
            orderCode,
            cupIndex: cup.cupIndex,
            totalCups: cup.totalCups,
            productName: cup.productName,
            sizeLabel: cup.sizeLabel,
            optionsSummary: cup.optionsSummary,
          });
        }
      }
    }

    // Attach cashback amount awarded from point_transactions
    const allCodes = rawTokens.map((t) => String(t.code || '')).filter(Boolean);
    const cashbackMap = new Map<string, number>();
    if (allCodes.length > 0) {
      const { data: txs } = await adminClient
        .from('point_transactions')
        .select('reference_id, amount')
        .eq('type', 'CASHBACK')
        .in('reference_id', allCodes.slice(0, 200));
      for (const tx of txs || []) {
        if (tx.reference_id) {
          cashbackMap.set(String(tx.reference_id), Number(tx.amount) || 0);
        }
      }
    }

    const nowMs = Date.now();
    const enriched = rawTokens.map((t) => {
      const code = String(t.code || '');
      const fromOrder = cupMap.get(code);
      const isExpiredTime =
        t.status === 'ACTIVE' && t.expires_at && new Date(t.expires_at).getTime() < nowMs;
      const effectiveStatus = isExpiredTime ? 'EXPIRED' : t.status;
      return {
        ...t,
        status: effectiveStatus,
        order_code: t.order_code || fromOrder?.orderCode || null,
        cup_index: t.cup_index ?? fromOrder?.cupIndex ?? null,
        total_cups: t.total_cups ?? fromOrder?.totalCups ?? null,
        product_name: t.product_name || fromOrder?.productName || null,
        size_label: t.size_label || fromOrder?.sizeLabel || null,
        options_summary: t.options_summary || fromOrder?.optionsSummary || null,
        cashback_awarded:
          t.cashback_awarded != null
            ? Number(t.cashback_awarded)
            : cashbackMap.get(code) ?? null,
        scan_url: buildCupQrScanUrl(code),
      };
    });

    // Overview counts from database
    const [{ count: activeCount }, { count: usedCount }, { count: totalCount }] = await Promise.all([
      adminClient
        .from('qr_tokens')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'ACTIVE'),
      adminClient
        .from('qr_tokens')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'USED'),
      adminClient.from('qr_tokens').select('*', { count: 'exact', head: true }),
    ]);

    const filtered = enriched.filter((t) => {
      if (status && status !== 'ALL' && t.status !== status) return false;
      if (!search) return true;
      const haystack = [
        t.code,
        t.order_code,
        t.product_name,
        t.scanner?.full_name,
        t.scanner?.phone,
        t.scanner?.email,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(search);
    });

    return NextResponse.json(
      {
        tokens: filtered,
        total: filtered.length,
        stats: {
          active: activeCount || 0,
          used: usedCount || 0,
          total: totalCount || enriched.length,
        },
        page,
        limit,
      },
      { headers: noCacheHeaders }
    );
  } catch (err: any) {
    console.error('QR list error:', err);
    return NextResponse.json(
      { error: 'Lỗi tải danh sách mã QR' },
      { status: 500, headers: noCacheHeaders }
    );
  }
}

// POST /api/admin/qr — Batch generate single-use QR tokens (ulabbrew.com/scan?<CODE>)
export async function POST(request: NextRequest) {
  try {
    const staff = await verifyPosStaff();
    const admin = staff || (await verifyAdmin());
    if (!admin || (staff && staff.staffRole === 'INVENTORY_STAFF')) {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const adminClient = createAdminClient();
    const body = await request.json();
    const { drink_value, quantity = 1, prefix = 'ULB' } = body;

    const value = parseInt(drink_value, 10);
    const count = Math.min(Math.max(parseInt(quantity, 10) || 1, 1), 50);

    if (!value || value <= 0) {
      return NextResponse.json(
        { error: 'Giá trị ly nước không hợp lệ' },
        { status: 400, headers: noCacheHeaders }
      );
    }

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + CUP_QR_EXPIRY_HOURS);

    const tokensToInsert = [];
    for (let i = 0; i < count; i++) {
      const code = generateCupQrTokenCode(prefix);
      tokensToInsert.push({
        code,
        drink_value: value,
        status: 'ACTIVE',
        expires_at: expiresAt.toISOString(),
      });
    }

    const { data: inserted, error } = await adminClient
      .from('qr_tokens')
      .insert(tokensToInsert)
      .select();

    if (error) {
      console.error('Batch QR insert error:', error);
      return NextResponse.json(
        { error: 'Lỗi lưu mã QR vào cơ sở dữ liệu' },
        { status: 500, headers: noCacheHeaders }
      );
    }

    const results = (inserted || tokensToInsert).map((t) => ({
      ...t,
      scan_url: buildCupQrScanUrl(t.code),
    }));

    return NextResponse.json(
      {
        success: true,
        count: results.length,
        tokens: results,
      },
      { headers: noCacheHeaders }
    );
  } catch (err: any) {
    console.error('Batch QR error:', err);
    return NextResponse.json(
      { error: 'Lỗi tạo lô mã QR' },
      { status: 500, headers: noCacheHeaders }
    );
  }
}

// DELETE /api/admin/qr — Delete a QR token or batch delete
export async function DELETE(request: NextRequest) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const adminClient = createAdminClient();
    const body = await request.json();
    const { code, codes } = body;

    let targetCodes: string[] = [];
    if (code) targetCodes = [code];
    if (Array.isArray(codes)) targetCodes = codes;

    if (targetCodes.length === 0) {
      return NextResponse.json(
        { error: 'Vui lòng cung cấp mã QR cần xóa' },
        { status: 400, headers: noCacheHeaders }
      );
    }

    const { error } = await adminClient.from('qr_tokens').delete().in('code', targetCodes);

    if (error) {
      console.error('Delete QR tokens error:', error);
      return NextResponse.json(
        { error: 'Lỗi khi xóa mã QR trong cơ sở dữ liệu' },
        { status: 500, headers: noCacheHeaders }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Đã xóa thành công ${targetCodes.length} mã QR`,
        deletedCodes: targetCodes,
      },
      { headers: noCacheHeaders }
    );
  } catch (err: any) {
    console.error('Delete QR error:', err);
    return NextResponse.json(
      { error: 'Lỗi máy chủ khi xóa mã QR' },
      { status: 500, headers: noCacheHeaders }
    );
  }
}
