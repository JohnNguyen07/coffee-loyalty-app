-- ============================================================
-- MIGRATION: 0015_m02_grab_settlements_and_channel.sql
-- Module: M02 (Module B) — GrabFood Channel & GrabMerchant Finance CSV Settlements
-- Quy tắc: Không xóa bảng, cột hoặc dữ liệu hiện có. Idempotent (chạy nhiều lần an toàn).
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Chỉ mục tối ưu truy vấn đơn hàng theo kênh (POS / WEB / GRAB)
CREATE INDEX IF NOT EXISTS idx_orders_channel_loc_created
  ON orders(business_id, location_id, channel, created_at DESC);

-- 2. Bảng GRAB_SETTLEMENT_ENTRIES (Đối soát chi tiết giao dịch tài chính GrabMerchant CSV 70 cột)
CREATE TABLE IF NOT EXISTS grab_settlement_entries (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id         UUID NOT NULL REFERENCES businesses(id) DEFAULT '00000000-0000-0000-0000-000000000001',
  location_id         UUID NOT NULL REFERENCES locations(id) DEFAULT '00000000-0000-0000-0000-000000000002',
  transaction_id      VARCHAR(120) NOT NULL,
  entry_category      VARCHAR(40) NOT NULL, -- Payment | Advertisement | Adjustment
  entry_status        VARCHAR(40) NOT NULL, -- Completed | Transferred | Cancelled
  short_order_id      VARCHAR(50),
  long_order_id       VARCHAR(120),
  booking_id          VARCHAR(120),
  settlement_id       VARCHAR(120),
  payment_method      VARCHAR(40),
  gross_amount        BIGINT NOT NULL DEFAULT 0,       -- Amount (VND)
  merchant_discount   BIGINT NOT NULL DEFAULT 0,       -- KM/Voucher quán chịu (số dương VND)
  net_sales           BIGINT NOT NULL DEFAULT 0,       -- Net Sales (VND)
  commission_amount   BIGINT NOT NULL DEFAULT 0,       -- Hoa hồng Grab (số dương VND)
  tax_amount          BIGINT NOT NULL DEFAULT 0,       -- VAT + PIT hoặc thuế quảng cáo (số dương VND)
  net_payout          BIGINT NOT NULL DEFAULT 0,       -- Total thực nhận (+ Payment / - Advertisement) (VND)
  description         TEXT,
  created_on          TIMESTAMPTZ,
  updated_on          TIMESTAMPTZ,
  transfer_date       TIMESTAMPTZ,
  linked_pos_order_id UUID REFERENCES orders(id),
  imported_by         UUID REFERENCES users(id),
  imported_by_name    VARCHAR(255),
  imported_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (business_id, transaction_id)
);

CREATE INDEX IF NOT EXISTS idx_grab_settlement_loc_created
  ON grab_settlement_entries(business_id, location_id, created_on DESC);

CREATE INDEX IF NOT EXISTS idx_grab_settlement_short_order
  ON grab_settlement_entries(business_id, location_id, short_order_id)
  WHERE short_order_id IS NOT NULL;

-- 3. Row Level Security (RLS) — CHỈ OWNER / ADMIN / MANAGER (Cửa hàng trưởng trở lên)
ALTER TABLE grab_settlement_entries ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF to_regprocedure('rbac_user_has_location_access(uuid,uuid)') IS NOT NULL
     AND to_regprocedure('rbac_user_has_business_role(uuid,text[])') IS NOT NULL THEN

    DROP POLICY IF EXISTS "RBAC finance read grab settlements" ON grab_settlement_entries;
    DROP POLICY IF EXISTS "RBAC finance manage grab settlements" ON grab_settlement_entries;
    DROP POLICY IF EXISTS "Manager read grab settlements" ON grab_settlement_entries;
    DROP POLICY IF EXISTS "Manager manage grab settlements" ON grab_settlement_entries;

    CREATE POLICY "RBAC finance read grab settlements" ON grab_settlement_entries FOR SELECT USING (
      rbac_user_has_business_role(business_id, ARRAY['OWNER', 'ADMIN', 'MANAGER'])
      AND rbac_user_has_location_access(business_id, location_id)
    );

    CREATE POLICY "RBAC finance manage grab settlements" ON grab_settlement_entries FOR ALL USING (
      rbac_user_has_business_role(business_id, ARRAY['OWNER', 'ADMIN', 'MANAGER'])
      AND rbac_user_has_location_access(business_id, location_id)
    ) WITH CHECK (
      rbac_user_has_business_role(business_id, ARRAY['OWNER', 'ADMIN', 'MANAGER'])
      AND rbac_user_has_location_access(business_id, location_id)
    );

  ELSE
    -- Fallback khi chưa chạy migration 0009
    DROP POLICY IF EXISTS "Manager read grab settlements" ON grab_settlement_entries;
    DROP POLICY IF EXISTS "Manager manage grab settlements" ON grab_settlement_entries;

    CREATE POLICY "Manager read grab settlements" ON grab_settlement_entries FOR SELECT USING (
      EXISTS (
        SELECT 1 FROM users
        WHERE (id = auth.uid() OR google_id = (SELECT auth.jwt() ->> 'sub'))
        AND (role IN ('ADMIN', 'OWNER') OR COALESCE(staff_role, '') IN ('OWNER', 'ADMIN', 'MANAGER'))
      )
    );

    CREATE POLICY "Manager manage grab settlements" ON grab_settlement_entries FOR ALL USING (
      EXISTS (
        SELECT 1 FROM users
        WHERE (id = auth.uid() OR google_id = (SELECT auth.jwt() ->> 'sub'))
        AND (role IN ('ADMIN', 'OWNER') OR COALESCE(staff_role, '') IN ('OWNER', 'ADMIN', 'MANAGER'))
      )
    );
  END IF;
END $$;
