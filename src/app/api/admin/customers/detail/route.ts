import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdmin, verifyPosStaff, escapeFilterInput } from '@/lib/auth-utils';
import { buildCupQrScanUrl, extractPosOrderMetadata } from '@/lib/pos/domain';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/admin/customers/detail?phone=... OR ?id=...
export async function GET(request: NextRequest) {
  try {
    const staff = await verifyPosStaff();
    const admin = staff || (await verifyAdmin());
    if (!admin || (staff && staff.staffRole === 'INVENTORY_STAFF')) {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const adminClient = createAdminClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const phone = searchParams.get('phone');
    const query = searchParams.get('query');

    // Quick search mode for auto-complete
    if (query) {
      const q = escapeFilterInput(query.trim());
      const { data: suggestions } = await adminClient
        .from('users')
        .select('id, full_name, phone, email, point_balance, total_spending, tier:tiers(name, code, cashback_rate)')
        .or(`phone.ilike.%${q}%,full_name.ilike.%${q}%,email.ilike.%${q}%`)
        .limit(10);

      return NextResponse.json({ suggestions: suggestions || [] });
    }

    if (!id && !phone) {
      return NextResponse.json({ error: 'Vui lòng cung cấp ID hoặc số điện thoại' }, { status: 400 });
    }

    let customerQuery = adminClient
      .from('users')
      .select('*, tier:tiers(*)');

    if (id) {
      customerQuery = customerQuery.eq('id', id);
    } else if (phone) {
      customerQuery = customerQuery.eq('phone', phone.trim());
    }

    const { data: customer, error } = await customerQuery.maybeSingle();

    if (error || !customer) {
      return NextResponse.json({ error: 'Không tìm thấy khách hàng' }, { status: 404 });
    }

    // Fetch transactions
    const { data: transactions } = await adminClient
      .from('point_transactions')
      .select('*')
      .eq('user_id', customer.id)
      .order('created_at', { ascending: false })
      .limit(30);

    // Fetch orders if available
    const { data: orders } = await adminClient
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('user_id', customer.id)
      .order('created_at', { ascending: false })
      .limit(15);

    // Fetch single-use cup QR tokens bound directly to this account
    const { data: scannedQrRows } = await adminClient
      .from('qr_tokens')
      .select('*')
      .eq('scanned_by', customer.id)
      .order('scanned_at', { ascending: false })
      .limit(30);

    const cupInfoMap = new Map<
      string,
      { orderCode: string; cupIndex: number; totalCups: number; productName: string; sizeLabel: string }
    >();
    const { data: recentOrdersForQr } = await adminClient
      .from('orders')
      .select('order_code, note')
      .order('created_at', { ascending: false })
      .limit(200);
    for (const o of recentOrdersForQr || []) {
      const meta = extractPosOrderMetadata(o as Record<string, unknown>);
      for (const c of meta.cupQrTokens || []) {
        if (c.code) {
          cupInfoMap.set(c.code, {
            orderCode: String(o.order_code || ''),
            cupIndex: c.cupIndex,
            totalCups: c.totalCups,
            productName: c.productName,
            sizeLabel: c.sizeLabel,
          });
        }
      }
    }

    const scannedQrTokens = (scannedQrRows || []).map((t: any) => {
      const info = cupInfoMap.get(String(t.code || ''));
      return {
        ...t,
        order_code: t.order_code || info?.orderCode || null,
        cup_index: t.cup_index ?? info?.cupIndex ?? null,
        total_cups: t.total_cups ?? info?.totalCups ?? null,
        product_name: t.product_name || info?.productName || null,
        size_label: t.size_label || info?.sizeLabel || null,
        scan_url: buildCupQrScanUrl(String(t.code || '')),
      };
    });

    // Calculate next tier progress
    const { data: nextTier } = await adminClient
      .from('tiers')
      .select('*')
      .gt('min_spending', customer.total_spending || 0)
      .order('min_spending', { ascending: true })
      .limit(1)
      .maybeSingle();

    return NextResponse.json({
      customer: {
        ...customer,
        next_tier: nextTier || null,
        transactions: transactions || [],
        orders: orders || [],
        scanned_qr_tokens: scannedQrTokens,
      },
    });
  } catch (err: any) {
    console.error('Customer detail error:', err);
    return NextResponse.json({ error: 'Lỗi tải thông tin chi tiết khách hàng' }, { status: 500 });
  }
}
