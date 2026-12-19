-- ============================================================
-- 0014_m01_cup_qr_labels_and_traceability.sql
-- Per-cup 50x30mm Barista + Single-Use Loyalty QR Sticker Labels
-- Link each QR token directly to its order, cup index, drink info,
-- cashback awarded, and enforce strict 1-scan-to-1-account locking.
-- ============================================================

ALTER TABLE qr_tokens
  ADD COLUMN IF NOT EXISTS order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS order_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS cup_index INT,
  ADD COLUMN IF NOT EXISTS total_cups INT,
  ADD COLUMN IF NOT EXISTS product_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS size_label VARCHAR(32),
  ADD COLUMN IF NOT EXISTS options_summary TEXT,
  ADD COLUMN IF NOT EXISTS cashback_awarded BIGINT,
  ADD COLUMN IF NOT EXISTS business_id UUID,
  ADD COLUMN IF NOT EXISTS location_id UUID;

CREATE INDEX IF NOT EXISTS idx_qr_tokens_order_id ON qr_tokens(order_id);
CREATE INDEX IF NOT EXISTS idx_qr_tokens_order_code ON qr_tokens(order_code);
CREATE INDEX IF NOT EXISTS idx_qr_tokens_scanned_by_time ON qr_tokens(scanned_by, scanned_at DESC);

-- Ensure atomic single-scan-per-QR and direct 1-QR-to-1-account binding
CREATE OR REPLACE FUNCTION process_qr_scan(
  p_qr_code VARCHAR,
  p_user_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_qr            qr_tokens%ROWTYPE;
  v_user          users%ROWTYPE;
  v_tier          tiers%ROWTYPE;
  v_cashback      BIGINT;
  v_new_balance   BIGINT;
  v_new_spending  BIGINT;
  v_new_tier_id   UUID;
  v_tier_bonus    BIGINT := 0;
  v_tier_changed  BOOLEAN := FALSE;
  v_new_tier_name VARCHAR := '';
  v_result        JSONB;
BEGIN
  -- Lock and fetch QR token row so concurrent scans serialize strictly
  SELECT * INTO v_qr FROM qr_tokens WHERE code = p_qr_code FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'QR_NOT_FOUND';
  END IF;

  IF v_qr.status = 'USED' OR v_qr.scanned_by IS NOT NULL THEN
    RAISE EXCEPTION 'QR_ALREADY_USED';
  END IF;

  IF v_qr.status = 'EXPIRED' OR (v_qr.expires_at IS NOT NULL AND v_qr.expires_at < NOW()) THEN
    RAISE EXCEPTION 'QR_EXPIRED';
  END IF;

  IF COALESCE(v_qr.drink_value, 0) <= 0 THEN
    RAISE EXCEPTION 'NO_POINTS_ELIGIBLE';
  END IF;

  -- Lock and fetch target user
  SELECT * INTO v_user FROM users WHERE id = p_user_id FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  -- Get current tier
  SELECT * INTO v_tier FROM tiers WHERE id = v_user.current_tier_id;

  -- Calculate cashback
  v_cashback := FLOOR(v_qr.drink_value * COALESCE(v_tier.cashback_rate, 3) / 100);
  v_new_balance := COALESCE(v_user.point_balance, 0) + v_cashback;
  v_new_spending := COALESCE(v_user.total_spending, 0) + v_qr.drink_value;

  -- Mark QR permanently used & bind to this single account
  UPDATE qr_tokens
  SET
    status = 'USED',
    scanned_by = p_user_id,
    scanned_at = NOW(),
    cashback_awarded = v_cashback
  WHERE code = p_qr_code
    AND status = 'ACTIVE'
    AND scanned_by IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'QR_ALREADY_USED';
  END IF;

  -- Log cashback transaction
  INSERT INTO point_transactions (user_id, type, amount, balance_after, reference_id, description)
  VALUES (
    p_user_id, 'CASHBACK', v_cashback, v_new_balance,
    p_qr_code,
    FORMAT('Hoàn %s%% từ tem QR ly %sđ', COALESCE(v_tier.cashback_rate, 3), v_qr.drink_value)
  );

  -- Check tier upgrade (highest to lowest)
  v_new_tier_id := v_user.current_tier_id;

  IF v_new_spending >= 6000000 AND NOT COALESCE(v_user.upgraded_to_diamond, FALSE) THEN
    SELECT id INTO v_new_tier_id FROM tiers WHERE code = 'DIAMOND';
    v_tier_bonus := 45000;
    v_new_balance := v_new_balance + v_tier_bonus;
    v_tier_changed := TRUE;
    v_new_tier_name := 'Diamond';

    UPDATE users SET upgraded_to_diamond = TRUE WHERE id = p_user_id;

    INSERT INTO point_transactions (user_id, type, amount, balance_after, reference_id, description)
    VALUES (p_user_id, 'TIER_UP_BONUS', v_tier_bonus, v_new_balance, 'DIAMOND', 'Thưởng thăng hạng Diamond');

  ELSIF v_new_spending >= 1250000 AND NOT COALESCE(v_user.upgraded_to_gold, FALSE) THEN
    SELECT id INTO v_new_tier_id FROM tiers WHERE code = 'GOLD';
    v_tier_bonus := 200000;
    v_new_balance := v_new_balance + v_tier_bonus;
    v_tier_changed := TRUE;
    v_new_tier_name := 'Gold';

    UPDATE users SET upgraded_to_gold = TRUE WHERE id = p_user_id;

    INSERT INTO point_transactions (user_id, type, amount, balance_after, reference_id, description)
    VALUES (p_user_id, 'TIER_UP_BONUS', v_tier_bonus, v_new_balance, 'GOLD', 'Thưởng thăng hạng Gold');

  ELSIF v_new_spending >= 500000 AND NOT COALESCE(v_user.upgraded_to_silver, FALSE) THEN
    SELECT id INTO v_new_tier_id FROM tiers WHERE code = 'SILVER';
    v_tier_bonus := 100000;
    v_new_balance := v_new_balance + v_tier_bonus;
    v_tier_changed := TRUE;
    v_new_tier_name := 'Silver';

    UPDATE users SET upgraded_to_silver = TRUE WHERE id = p_user_id;

    INSERT INTO point_transactions (user_id, type, amount, balance_after, reference_id, description)
    VALUES (p_user_id, 'TIER_UP_BONUS', v_tier_bonus, v_new_balance, 'SILVER', 'Thưởng thăng hạng Silver');
  END IF;

  -- Update user balance, spending & tier
  UPDATE users
  SET
    point_balance = v_new_balance,
    total_spending = v_new_spending,
    current_tier_id = v_new_tier_id,
    updated_at = NOW()
  WHERE id = p_user_id;

  v_result := jsonb_build_object(
    'cashback', v_cashback,
    'drink_value', v_qr.drink_value,
    'new_balance', v_new_balance,
    'new_spending', v_new_spending,
    'tier_changed', v_tier_changed,
    'new_tier_name', v_new_tier_name,
    'tier_bonus', v_tier_bonus,
    'cashback_rate', COALESCE(v_tier.cashback_rate, 3),
    'order_code', v_qr.order_code,
    'product_name', v_qr.product_name,
    'size_label', v_qr.size_label,
    'cup_index', v_qr.cup_index,
    'total_cups', v_qr.total_cups
  );

  RETURN v_result;
END;
$$;
