import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { extractQrCodeFromRawInput } from '@/lib/pos/domain';
import { NextRequest, NextResponse } from 'next/server';

// POST /api/qr/scan — Strict single-use QR scan bound permanently to 1 customer account
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const adminClient = createAdminClient();
    const body = await request.json();
    const { code, user_id, phone } = body;

    const cleanCode = extractQrCodeFromRawInput(typeof code === 'string' ? code : '');
    if (!cleanCode) {
      return NextResponse.json({ error: 'Vui lòng cung cấp mã QR hợp lệ' }, { status: 400 });
    }

    // 1. Identify target user account
    let profile: any = null;

    if (user_id) {
      const { data } = await adminClient
        .from('users')
        .select('*, tier:tiers(*)')
        .eq('id', user_id)
        .maybeSingle();
      profile = data;
    } else if (phone) {
      const normalized = String(phone).replace(/[\s\-()]/g, '');
      const { data } = await adminClient
        .from('users')
        .select('*, tier:tiers(*)')
        .eq('phone', normalized)
        .maybeSingle();
      profile = data;
    }

    if (!profile) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: byId } = await adminClient
          .from('users')
          .select('*, tier:tiers(*)')
          .eq('id', user.id)
          .maybeSingle();
        profile = byId;

        if (!profile) {
          const { data: byGoogle } = await adminClient
            .from('users')
            .select('*, tier:tiers(*)')
            .eq('google_id', user.id)
            .maybeSingle();
          profile = byGoogle;
        }
      }
    }

    if (!profile) {
      return NextResponse.json(
        { error: 'Vui lòng nhập số điện thoại hoặc đăng nhập để tích điểm' },
        { status: 401 }
      );
    }

    // 2. Look up existing QR token strictly (never auto-register unknown codes)
    const { data: qrToken, error: qrLookupErr } = await adminClient
      .from('qr_tokens')
      .select('*')
      .eq('code', cleanCode)
      .maybeSingle();

    if (qrLookupErr) {
      console.error('QR lookup error:', qrLookupErr);
      return NextResponse.json({ error: 'Lỗi kiểm tra mã QR trên hệ thống' }, { status: 500 });
    }

    if (!qrToken) {
      return NextResponse.json(
        { error: 'Mã QR không tồn tại hoặc không hợp lệ.' },
        { status: 404 }
      );
    }

    if (qrToken.status === 'USED' || qrToken.scanned_by) {
      const msg =
        qrToken.scanned_by === profile.id
          ? 'Mã QR này đã được tích điểm vào tài khoản của bạn trước đó. Mỗi mã chỉ được quét 1 lần.'
          : 'Mã QR này đã được quét sử dụng (mỗi mã chỉ áp dụng 1 lần cho 1 tài khoản).';
      return NextResponse.json({ error: msg, code: 'QR_ALREADY_USED' }, { status: 409 });
    }

    if (
      qrToken.status === 'EXPIRED' ||
      (qrToken.expires_at && new Date(qrToken.expires_at) < new Date())
    ) {
      return NextResponse.json(
        { error: 'Mã QR đã hết hạn (hiệu lực 72 giờ) hoặc thuộc đơn đã hủy.' },
        { status: 400 }
      );
    }

    if (!qrToken.drink_value || Number(qrToken.drink_value) <= 0) {
      return NextResponse.json(
        { error: 'Tem ly này thuộc đơn đã dùng điểm ví nên không cộng điểm mới.' },
        { status: 400 }
      );
    }

    // 3. Try atomic Supabase RPC first
    let rpcMissing = false;
    try {
      const { data: rpcResult, error: rpcError } = await adminClient.rpc('process_qr_scan', {
        p_qr_code: cleanCode,
        p_user_id: profile.id,
      });

      if (!rpcError && rpcResult) {
        return NextResponse.json({
          success: true,
          ...rpcResult,
        });
      }

      if (rpcError) {
        const msg = String(rpcError.message || '');
        if (msg.includes('QR_ALREADY_USED')) {
          return NextResponse.json(
            {
              error: 'Mã QR này đã được quét sử dụng (mỗi mã chỉ áp dụng 1 lần cho 1 tài khoản).',
              code: 'QR_ALREADY_USED',
            },
            { status: 409 }
          );
        }
        if (msg.includes('QR_EXPIRED')) {
          return NextResponse.json(
            { error: 'Mã QR đã hết hạn (hiệu lực 72 giờ) hoặc thuộc đơn đã hủy.' },
            { status: 400 }
          );
        }
        if (msg.includes('QR_NOT_FOUND')) {
          return NextResponse.json(
            { error: 'Mã QR không tồn tại hoặc không hợp lệ.' },
            { status: 404 }
          );
        }
        if (msg.includes('NO_POINTS_ELIGIBLE')) {
          return NextResponse.json(
            { error: 'Tem ly này thuộc đơn đã dùng điểm ví nên không cộng điểm mới.' },
            { status: 400 }
          );
        }
        rpcMissing = true;
      }
    } catch {
      rpcMissing = true;
    }

    if (!rpcMissing) {
      return NextResponse.json({ error: 'Không thể xử lý quét mã QR lúc này.' }, { status: 500 });
    }

    // 4. Atomic conditional claim fallback (in case RPC is not yet installed/upgraded)
    const nowIso = new Date().toISOString();
    const { data: claimed, error: claimErr } = await adminClient
      .from('qr_tokens')
      .update({
        status: 'USED',
        scanned_by: profile.id,
        scanned_at: nowIso,
      })
      .eq('code', cleanCode)
      .eq('status', 'ACTIVE')
      .is('scanned_by', null)
      .select('code, drink_value, scanned_by, scanned_at');

    if (claimErr) {
      console.error('QR atomic claim error:', claimErr);
      return NextResponse.json({ error: 'Lỗi xác nhận mã QR trên hệ thống.' }, { status: 500 });
    }

    if (!claimed || claimed.length === 0) {
      return NextResponse.json(
        {
          error: 'Mã QR này đã được quét. Mỗi mã chỉ được quét 1 lần.',
          code: 'QR_ALREADY_USED',
        },
        { status: 409 }
      );
    }

    const drinkValue = Number(claimed[0].drink_value || qrToken.drink_value) || 0;
    const tierRate = Number(profile.tier?.cashback_rate) || 3;
    const cashback = Math.floor((drinkValue * tierRate) / 100);
    const newSpending = (Number(profile.total_spending) || 0) + drinkValue;
    let newBalance = (Number(profile.point_balance) || 0) + cashback;

    // Best-effort persist cashback_awarded if migration 0014 column exists
    await adminClient
      .from('qr_tokens')
      .update({ cashback_awarded: cashback })
      .eq('code', cleanCode);

    // Check tier upgrade
    let newTierId = profile.current_tier_id;
    let tierChanged = false;
    let newTierName = profile.tier?.name || 'Member';
    let tierBonus = 0;

    const { data: allTiers } = await adminClient
      .from('tiers')
      .select('*')
      .order('min_spending', { ascending: false });

    if (allTiers && allTiers.length > 0) {
      for (const t of allTiers) {
        if (newSpending >= Number(t.min_spending)) {
          if (t.id !== profile.current_tier_id) {
            newTierId = t.id;
            tierChanged = true;
            newTierName = t.name;
            if (t.code === 'SILVER' && !profile.upgraded_to_silver) tierBonus = 100000;
            else if (t.code === 'GOLD' && !profile.upgraded_to_gold) tierBonus = 200000;
            else if (t.code === 'DIAMOND' && !profile.upgraded_to_diamond) tierBonus = 45000;
            newBalance += tierBonus;
          }
          break;
        }
      }
    }

    // Log CASHBACK point transaction tied directly to QR code
    await adminClient.from('point_transactions').insert({
      user_id: profile.id,
      type: 'CASHBACK',
      amount: cashback,
      balance_after: newBalance - tierBonus,
      reference_id: cleanCode,
      description: `Hoàn ${tierRate}% từ tem QR ly ${drinkValue.toLocaleString('vi-VN')}đ`,
    });

    if (tierBonus > 0) {
      await adminClient.from('point_transactions').insert({
        user_id: profile.id,
        type: 'TIER_UP_BONUS',
        amount: tierBonus,
        balance_after: newBalance,
        reference_id: newTierName,
        description: `Thưởng thăng hạng ${newTierName}`,
      });
    }

    const updatePayload: any = {
      point_balance: newBalance,
      total_spending: newSpending,
      current_tier_id: newTierId,
      updated_at: nowIso,
    };
    if (tierBonus > 0) {
      if (newTierName === 'Silver') updatePayload.upgraded_to_silver = true;
      if (newTierName === 'Gold') updatePayload.upgraded_to_gold = true;
      if (newTierName === 'Diamond') updatePayload.upgraded_to_diamond = true;
    }

    await adminClient.from('users').update(updatePayload).eq('id', profile.id);

    return NextResponse.json({
      success: true,
      cashback,
      drink_value: drinkValue,
      new_balance: newBalance,
      new_spending: newSpending,
      tier_changed: tierChanged,
      new_tier_name: newTierName,
      tier_bonus: tierBonus,
      cashback_rate: tierRate,
      code: cleanCode,
    });
  } catch (error: any) {
    console.error('Scan API error:', error);
    return NextResponse.json(
      { error: error?.message || 'Lỗi xử lý tích điểm, vui lòng thử lại' },
      { status: 500 }
    );
  }
}
