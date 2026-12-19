import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdmin, verifyPosStaff } from '@/lib/auth-utils';
import { extractQrCodeFromRawInput } from '@/lib/pos/domain';
import { NextRequest, NextResponse } from 'next/server';

// POST /api/admin/qr/redeem — Staff manually redeems a single-use QR code for a customer by phone number
export async function POST(request: NextRequest) {
  try {
    const staff = await verifyPosStaff();
    const admin = staff || (await verifyAdmin());
    if (!admin || (staff && staff.staffRole === 'INVENTORY_STAFF')) {
      return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 403 });
    }

    const adminClient = createAdminClient();
    const body = await request.json();
    const { code, phone } = body;

    const cleanCode = extractQrCodeFromRawInput(typeof code === 'string' ? code : '');
    if (!cleanCode) {
      return NextResponse.json({ error: 'Vui lòng cung cấp mã QR hợp lệ' }, { status: 400 });
    }

    const cleanPhone = String(phone || '').replace(/[\s\-()]/g, '').trim();
    if (!cleanPhone) {
      return NextResponse.json(
        { error: 'Vui lòng cung cấp số điện thoại khách hàng nhận điểm' },
        { status: 400 }
      );
    }

    // 1. Find user by phone
    const { data: user, error: userErr } = await adminClient
      .from('users')
      .select('*, tier:tiers(*)')
      .eq('phone', cleanPhone)
      .maybeSingle();

    if (userErr || !user) {
      return NextResponse.json(
        { error: `Không tìm thấy khách hàng với số điện thoại ${cleanPhone}` },
        { status: 404 }
      );
    }

    // 2. Find QR token
    const { data: token, error: tokenErr } = await adminClient
      .from('qr_tokens')
      .select('*')
      .eq('code', cleanCode)
      .maybeSingle();

    if (tokenErr || !token) {
      return NextResponse.json({ error: 'Mã QR không tồn tại trong hệ thống' }, { status: 404 });
    }

    if (token.status === 'USED' || token.scanned_by) {
      return NextResponse.json(
        {
          error: `Mã QR này đã được quét sử dụng trước đó vào lúc ${new Date(
            token.scanned_at || token.created_at
          ).toLocaleString('vi-VN')}. Mỗi mã chỉ dùng 1 lần.`,
        },
        { status: 409 }
      );
    }

    if (
      token.status === 'EXPIRED' ||
      (token.expires_at && new Date(token.expires_at) < new Date())
    ) {
      return NextResponse.json(
        { error: 'Mã QR này đã hết hạn sử dụng (72 giờ) hoặc thuộc đơn đã hủy.' },
        { status: 400 }
      );
    }

    const drinkValue = Number(token.drink_value) || 0;
    if (drinkValue <= 0) {
      return NextResponse.json(
        { error: 'Tem ly này thuộc đơn đã dùng điểm ví nên không cộng điểm mới.' },
        { status: 400 }
      );
    }

    // 3. Atomically claim token first (strict single-scan guarantee)
    const nowIso = new Date().toISOString();
    const { data: claimed, error: claimErr } = await adminClient
      .from('qr_tokens')
      .update({
        status: 'USED',
        scanned_by: user.id,
        scanned_at: nowIso,
      })
      .eq('code', cleanCode)
      .eq('status', 'ACTIVE')
      .is('scanned_by', null)
      .select('code');

    if (claimErr) {
      console.error('QR atomic claim error:', claimErr);
      return NextResponse.json({ error: 'Lỗi cập nhật trạng thái tem QR' }, { status: 500 });
    }

    if (!claimed || claimed.length === 0) {
      return NextResponse.json(
        { error: 'Mã QR này đã được quét sử dụng. Mỗi mã chỉ áp dụng 1 lần.' },
        { status: 409 }
      );
    }

    // 4. Calculate cashback based on user's tier
    const rate = Number(user.tier?.cashback_rate) || 3.0;
    const cashbackAmount = Math.floor((drinkValue * rate) / 100);
    const newSpending = (Number(user.total_spending) || 0) + drinkValue;
    let newBalance = (Number(user.point_balance) || 0) + cashbackAmount;

    await adminClient
      .from('qr_tokens')
      .update({ cashback_awarded: cashbackAmount })
      .eq('code', cleanCode);

    // Check tier upgrade + bonus parity with /api/qr/scan
    const { data: allTiers } = await adminClient
      .from('tiers')
      .select('*')
      .order('min_spending', { ascending: false });

    let targetTier = user.tier;
    let isUpgraded = false;
    let tierBonus = 0;
    const tierFlags: Record<string, boolean> = {};

    if (allTiers && allTiers.length > 0) {
      for (const t of allTiers) {
        if (newSpending >= Number(t.min_spending)) {
          if (t.id !== user.current_tier_id) {
            targetTier = t;
            isUpgraded = true;
            if (t.code === 'SILVER' && !user.upgraded_to_silver) {
              tierBonus = 100000;
              tierFlags.upgraded_to_silver = true;
            } else if (t.code === 'GOLD' && !user.upgraded_to_gold) {
              tierBonus = 200000;
              tierFlags.upgraded_to_gold = true;
            } else if (t.code === 'DIAMOND' && !user.upgraded_to_diamond) {
              tierBonus = 45000;
              tierFlags.upgraded_to_diamond = true;
            }
            newBalance += tierBonus;
          }
          break;
        }
      }
    }

    // 5. Update user balance & spending
    await adminClient
      .from('users')
      .update({
        point_balance: newBalance,
        total_spending: newSpending,
        current_tier_id: targetTier?.id || user.current_tier_id,
        ...tierFlags,
        updated_at: nowIso,
      })
      .eq('id', user.id);

    // 6. Record transaction(s)
    const { data: tx } = await adminClient
      .from('point_transactions')
      .insert({
        user_id: user.id,
        type: 'CASHBACK',
        amount: cashbackAmount,
        balance_after: newBalance - tierBonus,
        reference_id: cleanCode,
        description: `Thu ngân tích điểm thủ công tem QR ly ${drinkValue.toLocaleString('vi-VN')}đ (hoàn ${rate}%)`,
      })
      .select()
      .single();

    if (tierBonus > 0 && targetTier?.name) {
      await adminClient.from('point_transactions').insert({
        user_id: user.id,
        type: 'TIER_UP_BONUS',
        amount: tierBonus,
        balance_after: newBalance,
        reference_id: targetTier.name,
        description: `Thưởng thăng hạng ${targetTier.name}`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Đã tích thành công ${(cashbackAmount + tierBonus).toLocaleString('vi-VN')}đ vào ví khách hàng ${user.full_name || user.phone}!`,
      drink_value: drinkValue,
      cashback_amount: cashbackAmount,
      tier_bonus: tierBonus,
      cashback_rate: rate,
      customer: {
        id: user.id,
        full_name: user.full_name,
        phone: user.phone,
        point_balance: newBalance,
        tier: targetTier?.name || 'Member',
        isUpgraded,
      },
      transaction: tx,
    });
  } catch (err: any) {
    console.error('QR redemption error:', err);
    return NextResponse.json({ error: 'Lỗi thực hiện đổi tem tích điểm' }, { status: 500 });
  }
}
