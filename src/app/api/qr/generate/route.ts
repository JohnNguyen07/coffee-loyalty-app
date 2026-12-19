import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  CUP_QR_EXPIRY_HOURS,
  buildCupQrScanUrl,
  generateCupQrTokenCode,
} from '@/lib/pos/domain';
import { NextRequest, NextResponse } from 'next/server';

// POST /api/qr/generate — Generate single-use QR code (ulabbrew.com/scan?<CODE>)
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const adminClient = createAdminClient();

    let creatorId: string | null = null;
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      let { data: profile } = await adminClient
        .from('users')
        .select('id, role')
        .eq('id', user.id)
        .maybeSingle();

      if (!profile) {
        const { data: byGoogle } = await adminClient
          .from('users')
          .select('id, role')
          .eq('google_id', user.id)
          .maybeSingle();
        profile = byGoogle;
      }

      if (profile) {
        creatorId = profile.id;
      }
    }

    const body = await request.json();
    const { drink_value, custom_code } = body;

    const value = parseInt(drink_value, 10);
    if (!value || value <= 0) {
      return NextResponse.json({ error: 'Giá trị ly nước không hợp lệ' }, { status: 400 });
    }

    const code =
      typeof custom_code === 'string' && custom_code.trim()
        ? custom_code.trim().slice(0, 32)
        : generateCupQrTokenCode('ULB');

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + CUP_QR_EXPIRY_HOURS);

    const { data: qrToken, error } = await adminClient
      .from('qr_tokens')
      .insert({
        code,
        drink_value: value,
        status: 'ACTIVE',
        created_by: creatorId,
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .maybeSingle();

    if (error) {
      console.warn('QR insert warning:', error);
      return NextResponse.json({ error: 'Không lưu được mã QR vào cơ sở dữ liệu' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      code,
      drink_value: value,
      qr_token: qrToken,
      scan_url: buildCupQrScanUrl(code),
    });
  } catch (err: any) {
    console.error('QR generate API error:', err);
    return NextResponse.json({ error: 'Lỗi tạo mã QR' }, { status: 500 });
  }
}
