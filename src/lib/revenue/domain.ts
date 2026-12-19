export type DateRangePreset = 'ALL_TIME' | 'TODAY' | 'YESTERDAY' | 'LAST_7_DAYS' | 'THIS_MONTH' | 'CUSTOM';
export type VarianceStatus = 'BALANCED' | 'SURPLUS' | 'SHORTAGE';

export interface RawOrderItem {
  product_name?: string;
  size?: string;
  quantity?: number;
  subtotal?: number;
  unit_price?: number;
}

export interface RawOrderForRevenue {
  id: string;
  order_code: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  subtotal: number;
  total_due: number;
  points_used: number;
  discount_amount?: number;
  payment_method?: string;
  amount_received?: number;
  change_due?: number;
  channel?: string;
  created_at: string;
  customer_name?: string;
  customer_phone?: string;
  cancel_reason?: string;
  note?: string;
  items?: RawOrderItem[];
}

export interface CashReconciliationInput {
  openingCash: number;
  actualCashCounted?: number;
  cashPayouts?: number; // Tiền chi ra tại quầy
}

export interface RevenueMetricCardData {
  paidOrderRevenue: number;     // Doanh thu đơn đã thanh toán (VND)
  orderCount: number;           // Số đơn hàng (Đơn)
  totalMoneyCollected: number;  // Tổng tiền thực tế đã thu (Gộp chung tài khoản Tiền)
  actualCash: number;           // Alias giữ tương thích
  bankTransferAmount: number;   // Alias giữ tương thích
}

export interface OrderRevenueBreakdown {
  grossSales: number;           // Doanh thu gộp (tổng subtotal)
  discounts: number;            // Giảm giá trực tiếp
  pointsDiscount: number;       // Giảm giá qua trừ điểm ví
  netRevenue: number;           // Doanh thu thuần = Doanh thu đơn đã thanh toán
  averageOrderValue: number;    // Giá trị trung bình / đơn (AOV)
  addonRevenue?: number;        // Doanh thu riêng từ Topping / Lựa chọn thêm
  addonCount?: number;          // Tổng số phần Topping có phí đã bán
}

export interface PaymentCollectionBreakdown {
  cashCollected: number;        // Gộp chung tài khoản Tiền
  bankTransferCollected: number;// 0 (Đã gộp chung vào tiền)
  ewalletCollected: number;     // 0
  totalCollected: number;       // Tổng tiền thực tế đã thu
}

export interface RefundBreakdown {
  totalRefunded: number;        // Tổng tiền hoàn lại do đơn hủy
  cashRefunded: number;         // Tiền hoàn lại
  bankTransferRefunded: number;
  pointsRefunded: number;       // Điểm ví hoàn lại
  cancelledOrderCount: number;  // Số đơn bị hủy
}

export interface CashReconciliationBreakdown {
  openingCash: number;          // Tiền thối / tiền quỹ đầu ca
  cashSales: number;            // Tiền thu từ bán hàng
  cashRefunds: number;          // Tiền hoàn cho đơn hủy
  cashPayouts: number;          // Tiền chi ra tại quầy
  expectedCash: number;         // Tiền lý thuyết trong quỹ
  actualCash: number;           // Tiền thực tế kiểm đếm
  cashVariance: number;         // Chênh lệch (actual - expected)
  varianceStatus: VarianceStatus;
}

export interface BestSellerItem {
  productName: string;
  categoryName: string;
  quantitySold: number;
  totalRevenue: number;
}

export interface HourlySalesBucket {
  hourLabel: string;
  orderCount: number;
  revenue: number;
}

export interface DailySalesBucket {
  date: string;
  label: string;
  orderCount: number;
  grossSales: number;
  discounts: number;
  netRevenue: number;
  cancelledCount: number;
  refundedAmount: number;
}

export interface CategoryRevenueItem {
  categoryName: string;
  quantitySold: number;
  totalRevenue: number;
  sharePercent: number;
}

export interface ChannelRevenueItem {
  channel: 'POS' | 'WEB' | 'GRAB';
  label: string;
  orderCount: number;
  netRevenue: number;
  averageOrderValue: number;
  sharePercent: number;
}

export function isGrabChannelOrder(ord: Pick<RawOrderForRevenue, 'channel' | 'order_code'>): boolean {
  const rawChannel = String(ord.channel || '').toUpperCase();
  const code = String(ord.order_code || '').toUpperCase();
  return rawChannel === 'GRAB' || code.startsWith('GRB-') || code.startsWith('GFS-');
}

export function isUnsettledGrabCounterTicket(
  ord: Pick<RawOrderForRevenue, 'channel' | 'order_code' | 'total_due' | 'subtotal'>
): boolean {
  return (
    isGrabChannelOrder(ord) &&
    Math.max(0, Number(ord.total_due) || 0) === 0 &&
    Math.max(0, Number(ord.subtotal) || 0) === 0
  );
}

export interface NetOperatingCashflowBreakdown {
  grossSales: number;
  totalDiscounts: number;
  netSalesRevenue: number;
  storeReceiptInflows: number;
  storeExpenseOutflows: number;
  netOperatingCashflow: number;
  expenseToRevenueRatio: number;
}

export interface StoreFundOverview {
  openingFloat: number;
  paidSalesInflow: number;
  manualReceiptInflow: number;
  refundOutflow: number;
  manualPaymentOutflow: number;
  theoreticalClosingBalance: number;
}

export interface RevenueSummaryResult {
  metrics: RevenueMetricCardData;
  orderRevenue: OrderRevenueBreakdown;
  collection: PaymentCollectionBreakdown;
  refunds: RefundBreakdown;
  cashReconciliation: CashReconciliationBreakdown;
  bestSellers: BestSellerItem[];
  hourlySales: HourlySalesBucket[];
  dailySales: DailySalesBucket[];
  categoryRevenue: CategoryRevenueItem[];
  channelBreakdown: ChannelRevenueItem[];
  totalOrdersPlaced: number;
  completedOrdersCount: number;
  pendingOrdersCount: number;
  cancelledOrdersCount: number;
}

// ── Vietnamese Denominations for Cash Drawer Count ──
export type DenominationKey = '500k' | '200k' | '100k' | '50k' | '20k' | '10k' | '5k' | '2k' | '1k';

export const DENOMINATION_VALUES: Record<DenominationKey, number> = {
  '500k': 500000,
  '200k': 200000,
  '100k': 100000,
  '50k': 50000,
  '20k': 20000,
  '10k': 10000,
  '5k': 5000,
  '2k': 2000,
  '1k': 1000,
};

export function calculateDenominationsTotal(counts: Partial<Record<DenominationKey, number>>): number {
  let total = 0;
  for (const [key, val] of Object.entries(counts)) {
    const denom = DENOMINATION_VALUES[key as DenominationKey];
    if (denom && typeof val === 'number' && val > 0) {
      total += denom * Math.floor(val);
    }
  }
  return total;
}

// ── Cash Transactions & Cashbook (Sổ Quỹ Tiền Cửa Hàng) ──
export type CashTransactionType = 'RECEIPT' | 'PAYMENT';
export type CashTransactionStatus = 'POSTED' | 'VOIDED';

export type CashTransactionCategory =
  | 'RAW_MATERIAL'     // Mua đá bi, sữa, chanh sả, nguyên liệu khẩn cấp
  | 'PACKAGING'        // Ly, nắp, ống hút, túi chữ T
  | 'UTILITIES'        // Tiền điện, nước, rác, internet, gửi xe
  | 'SALARY_ADVANCE'   // Tạm ứng lương nhân viên
  | 'SHIPPING'         // Tiền trả shipper ngoài
  | 'OPENING_FLOAT'    // Rót tiền quỹ / tiền thối đầu ca
  | 'BANK_DEPOSIT'     // Nộp tiền doanh thu về chủ quán / ngân hàng
  | 'GRAB_ADS'         // Chi phí quảng cáo & chiến dịch GrabFood (trừ qua tài khoản sàn)
  | 'OTHER';           // Chi phí khác

export const CASH_CATEGORY_LABELS: Record<CashTransactionCategory, string> = {
  RAW_MATERIAL: 'Nguyên liệu mua ngoài (Đá, sữa, chanh...)',
  PACKAGING: 'Bao bì & Dụng cụ (Ly, ống hút, túi...)',
  UTILITIES: 'Sinh hoạt & Tiện ích (Điện, nước, rác, xe...)',
  SALARY_ADVANCE: 'Tạm ứng lương nhân viên',
  SHIPPING: 'Chi phí giao hàng (Shipper ngoài)',
  OPENING_FLOAT: 'Rót tiền quỹ / Tiền thối đầu ca',
  BANK_DEPOSIT: 'Nộp tiền doanh thu về chủ quán / Ngân hàng',
  GRAB_ADS: 'Quảng cáo & Chiến dịch GrabFood',
  OTHER: 'Khoản thu / chi khác',
};

export interface CashTransaction {
  id: string;
  code: string;
  shiftId?: string | null;
  type: CashTransactionType;
  category: CashTransactionCategory;
  amount: number;
  paymentMethod?: string;
  recipientPayer: string;
  notes?: string;
  createdByName: string;
  createdAt: string;
  runningBalance?: number;
  status?: CashTransactionStatus;
  voidReason?: string | null;
  voidedByName?: string | null;
  voidedAt?: string | null;
  idempotencyKey?: string | null;
  locationId?: string;
  businessId?: string;
}

export interface CashbookSummary {
  openingBalance: number;
  totalIn: number;
  totalOut: number;
  closingBalance: number;
  transactions: CashTransaction[];
  categoryBreakdown: Record<string, number>;
  activeCount: number;
  voidedCount: number;
  storeFund: StoreFundOverview;
}

export function calculateStoreFundOverview(params: {
  openingFloat: number;
  paidSalesInflow: number;
  refundOutflow: number;
  manualReceiptInflow: number;
  manualPaymentOutflow: number;
}): StoreFundOverview {
  const openingFloat = Math.max(0, Math.round(params.openingFloat || 0));
  const paidSalesInflow = Math.max(0, Math.round(params.paidSalesInflow || 0));
  const manualReceiptInflow = Math.max(0, Math.round(params.manualReceiptInflow || 0));
  const refundOutflow = Math.max(0, Math.round(params.refundOutflow || 0));
  const manualPaymentOutflow = Math.max(0, Math.round(params.manualPaymentOutflow || 0));

  return {
    openingFloat,
    paidSalesInflow,
    manualReceiptInflow,
    refundOutflow,
    manualPaymentOutflow,
    theoreticalClosingBalance:
      openingFloat + paidSalesInflow + manualReceiptInflow - refundOutflow - manualPaymentOutflow,
  };
}

export function calculateCashbookSummary(
  openingBalance: number,
  transactions: CashTransaction[],
  paidSalesInflow = 0,
  refundOutflow = 0
): CashbookSummary {
  let totalIn = 0;
  let totalOut = 0;
  let currentBalance = Math.max(0, openingBalance);
  let activeCount = 0;
  let voidedCount = 0;

  // Sort chronologically ascending to calculate running balance
  const sorted = [...transactions].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const categoryBreakdown: Record<string, number> = {};

  const withRunning = sorted.map((tx) => {
    const status: CashTransactionStatus = tx.status === 'VOIDED' ? 'VOIDED' : 'POSTED';
    if (status === 'VOIDED') {
      voidedCount++;
      return {
        ...tx,
        status,
        runningBalance: currentBalance,
      };
    }

    activeCount++;
    if (tx.type === 'RECEIPT') {
      totalIn += tx.amount;
      currentBalance += tx.amount;
    } else {
      totalOut += tx.amount;
      currentBalance -= tx.amount;
      categoryBreakdown[tx.category] = (categoryBreakdown[tx.category] || 0) + tx.amount;
    }
    return {
      ...tx,
      status,
      runningBalance: currentBalance,
    };
  });

  withRunning.reverse();

  const storeFund = calculateStoreFundOverview({
    openingFloat: Math.max(0, openingBalance),
    paidSalesInflow,
    refundOutflow,
    manualReceiptInflow: totalIn,
    manualPaymentOutflow: totalOut,
  });

  return {
    openingBalance,
    totalIn,
    totalOut,
    closingBalance: currentBalance,
    transactions: withRunning,
    categoryBreakdown,
    activeCount,
    voidedCount,
    storeFund,
  };
}

// ── Shift Session (Quản lý ca bán hàng) ──
export interface ShiftSession {
  id: string;
  code: string;
  shiftName: string;
  status: 'OPEN' | 'CLOSED';
  openedAt: string;
  closedAt?: string | null;
  openedByName: string;
  closedByName?: string | null;
  openingCash: number;
  cashSales: number;
  cashRefunds: number;
  cashIn: number;
  cashOut: number;
  expectedCash: number;
  actualCash?: number | null;
  cashVariance?: number;
  varianceStatus?: VarianceStatus;
  cashRetained?: number;
  cashHandedOver?: number;
  orderCount?: number;
  notes?: string | null;
  denominations?: Partial<Record<DenominationKey, number>>;
  locationId?: string;
  businessId?: string;
  idempotencyKey?: string | null;
}

export function calculateShiftReconciliation(params: {
  openingCash: number;
  cashSales: number;
  cashRefunds: number;
  cashIn: number;
  cashOut: number;
  actualCash: number;
  cashRetained?: number;
}): {
  expectedCash: number;
  cashVariance: number;
  varianceStatus: VarianceStatus;
  cashHandedOver: number;
} {
  const opening = Math.max(0, params.openingCash);
  const sales = Math.max(0, params.cashSales);
  const refunds = Math.max(0, params.cashRefunds);
  const cin = Math.max(0, params.cashIn);
  const cout = Math.max(0, params.cashOut);
  const actual = Math.max(0, params.actualCash);

  const expectedCash = opening + sales - refunds + cin - cout;
  const cashVariance = actual - expectedCash;
  const varianceStatus: VarianceStatus =
    cashVariance === 0 ? 'BALANCED' : cashVariance > 0 ? 'SURPLUS' : 'SHORTAGE';

  const retained = Math.max(0, params.cashRetained || 0);
  const cashHandedOver = Math.max(0, actual - retained);

  return {
    expectedCash,
    cashVariance,
    varianceStatus,
    cashHandedOver,
  };
}

/**
 * Normalizes payment method string (Unified into 'TIEN').
 */
export function normalizePaymentMethod(method?: string): string {
  if (typeof method === 'string') {
    return 'TIEN';
  }
  return 'TIEN';
}

/**
 * Shared helper categorizing a menu item into its operational drink group.
 */
export function categorizeProductItem(cleanName: string, size?: string): string {
  const lower = cleanName.toLowerCase();
  if (lower.startsWith('topping ') || String(size || '').toLowerCase() === 'phần') {
    return 'Topping & Lựa chọn thêm';
  }
  if (String(size || '').toLowerCase() === 'chai' || lower.includes('pure black')) {
    return 'Cold Brew Chai';
  }
  if (
    lower.includes('cam sả') ||
    lower.includes('chanh vàng') ||
    lower.includes('nước dừa') ||
    lower.includes('vải') ||
    lower.includes('cold brew')
  ) {
    return 'Cold Brew';
  }
  if (lower.includes('matcha')) {
    return 'Matcha';
  }
  if (lower.includes('cà phê') || lower.includes('espresso') || lower.includes('latte')) {
    return 'Pha Máy';
  }
  return 'Khác';
}

/**
 * Normalizes historical and current drink names so past sales quantities and revenue
 * aggregate seamlessly with updated menu items.
 */
function canonicalizeProductName(raw: string): string {
  const cleaned = raw.replace(/\s*\[.*\]$/, '').trim();
  const lower = cleaned.toLowerCase();
  if (lower === 'original cold brew') return 'Original Cold Brew';
  if (lower === 'cold brew cam sả' || lower === 'cold brew cam sa') return 'Cold Brew Cam Sả';
  if (lower === 'cold brew chanh vàng' || lower === 'cold brew chanh vang') return 'Cold Brew Chanh Vàng';
  if (lower === 'cold brew dâu tằm' || lower === 'cold brew dau tam') return 'Cold Brew Dâu Tằm';
  if (lower === 'cold brew vanilla') return 'Cold Brew Vanilla';
  if (lower === 'cold brew salted caramel') return 'Cold Brew Salted Caramel';
  if (lower === 'cold brew pistachio' || lower === 'cold brew pitaschio') return 'Cold Brew Pistachio';
  if (lower === 'cold brew nước dừa' || lower === 'cold brew nuoc dua') return 'Cold Brew Nước Dừa';
  if (lower === 'cold brew vải' || lower === 'cold brew vai') return 'Cold Brew Vải';
  if (lower === 'matcha latte') return 'Matcha Latte';
  if (lower === 'matcha coco') return 'Matcha Coco';
  if (lower === 'matcha oat') return 'Matcha Oat';
  if (lower === 'matcha cold whisk') return 'Matcha Cold Whisk';
  if (lower === 'strawberry matcha' || lower === 'strawberry matcha latte') return 'Strawberry Matcha Latte';
  if (lower === 'matcha kem muối' || lower === 'matcha kem muoi') return 'Matcha Kem Muối';
  if (lower === 'pure black cold brew') return 'Pure Black Cold Brew';
  return cleaned;
}

/**
 * Extract topping quantity and revenue from an order item (handles both inline bracket addons and standalone topping lines).
 */
export function extractOrderItemToppingMetrics(item: RawOrderItem): {
  toppingCount: number;
  toppingRevenue: number;
  isStandaloneTopping: boolean;
} {
  const rawName = String(item.product_name || '');
  const lower = rawName.toLowerCase();
  const sizeLower = String(item.size || '').toLowerCase();
  const qty = Math.max(1, Number(item.quantity) || 1);
  const itemSubtotal = Math.max(
    0,
    Number(item.subtotal) || (Number(item.unit_price) || 0) * qty
  );

  const isStandaloneTopping = lower.startsWith('topping ') || sizeLower === 'phần';
  if (isStandaloneTopping) {
    return {
      toppingCount: qty,
      toppingRevenue: itemSubtotal,
      isStandaloneTopping: true,
    };
  }

  const bracketStart = rawName.indexOf('[');
  const bracketEnd = rawName.lastIndexOf(']');
  if (bracketStart === -1 || bracketEnd <= bracketStart) {
    return { toppingCount: 0, toppingRevenue: 0, isStandaloneTopping: false };
  }

  const optText = rawName.slice(bracketStart + 1, bracketEnd).toLowerCase();
  let paidAddonPerCup = 0;
  if (optText.includes('kem béo') || optText.includes('kem beo')) {
    paidAddonPerCup += 1;
  }
  if (optText.includes('1g matcha')) {
    paidAddonPerCup += 1;
  }

  return {
    toppingCount: paidAddonPerCup * qty,
    toppingRevenue: paidAddonPerCup * 5000 * qty,
    isStandaloneTopping: false,
  };
}

/**
 * Calculates Best Sellers ranking.
 */
export function calculateBestSellers(orders: RawOrderForRevenue[], limit = 12): BestSellerItem[] {
  const map = new Map<string, { quantity: number; revenue: number; category: string }>();

  for (const ord of orders) {
    if (ord.status !== 'CONFIRMED') continue;
    const items = ord.items || [];
    for (const it of items) {
      const rawName = String(it.product_name || 'Món');
      const cleanName = canonicalizeProductName(rawName);
      const qty = Number(it.quantity) || 1;
      const subtotal = Number(it.subtotal) || (Number(it.unit_price || 0) * qty) || 0;
      const cat = categorizeProductItem(cleanName, it.size);

      const existing = map.get(cleanName) || { quantity: 0, revenue: 0, category: cat };
      existing.quantity += qty;
      existing.revenue += subtotal;
      map.set(cleanName, existing);
    }
  }

  const list: BestSellerItem[] = Array.from(map.entries()).map(([name, data]) => ({
    productName: name,
    categoryName: data.category,
    quantitySold: data.quantity,
    totalRevenue: data.revenue,
  }));

  list.sort((a, b) => b.totalRevenue - a.totalRevenue);
  return list.slice(0, limit);
}

/**
 * Calculates revenue breakdown by drink category.
 */
export function calculateCategoryRevenue(orders: RawOrderForRevenue[]): CategoryRevenueItem[] {
  const map = new Map<string, { quantity: number; revenue: number }>();
  let totalRev = 0;

  for (const ord of orders) {
    if (ord.status !== 'CONFIRMED') continue;
    const items = ord.items || [];
    for (const it of items) {
      const cleanName = canonicalizeProductName(String(it.product_name || 'Món'));
      const qty = Number(it.quantity) || 1;
      const subtotal = Math.max(0, Number(it.subtotal) || (Number(it.unit_price || 0) * qty) || 0);
      const cat = categorizeProductItem(cleanName, it.size);

      const existing = map.get(cat) || { quantity: 0, revenue: 0 };
      existing.quantity += qty;
      existing.revenue += subtotal;
      map.set(cat, existing);
      totalRev += subtotal;
    }
  }

  return Array.from(map.entries())
    .map(([categoryName, data]) => ({
      categoryName,
      quantitySold: data.quantity,
      totalRevenue: data.revenue,
      sharePercent: totalRev > 0 ? Math.round((data.revenue / totalRev) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.totalRevenue - a.totalRevenue);
}

/**
 * Calculates channel revenue breakdown (POS vs WEB vs GRAB).
 */
export function calculateChannelBreakdown(orders: RawOrderForRevenue[]): ChannelRevenueItem[] {
  const acc: Record<'POS' | 'WEB' | 'GRAB', { count: number; revenue: number }> = {
    POS: { count: 0, revenue: 0 },
    WEB: { count: 0, revenue: 0 },
    GRAB: { count: 0, revenue: 0 },
  };

  for (const ord of orders) {
    if (ord.status !== 'CONFIRMED') continue;
    if (isUnsettledGrabCounterTicket(ord)) continue;
    const rawChannel = String(ord.channel || '').toUpperCase();
    const code = String(ord.order_code || '').toUpperCase();
    const resolvedChannel: 'POS' | 'WEB' | 'GRAB' = isGrabChannelOrder(ord)
      ? 'GRAB'
      : rawChannel === 'WEB' || code.startsWith('CF-') || code.startsWith('ULAB-')
        ? 'WEB'
        : 'POS';
    acc[resolvedChannel].count++;
    acc[resolvedChannel].revenue += Math.max(0, Number(ord.total_due) || 0);
  }

  const totalRev = acc.POS.revenue + acc.WEB.revenue + acc.GRAB.revenue;
  const labels: Record<'POS' | 'WEB' | 'GRAB', string> = {
    POS: 'POS Tại Quầy',
    WEB: 'Đặt Hàng Online / Web',
    GRAB: 'GrabFood (Thực nhận)',
  };
  return (['POS', 'WEB', 'GRAB'] as const).map((ch) => ({
    channel: ch,
    label: labels[ch],
    orderCount: acc[ch].count,
    netRevenue: acc[ch].revenue,
    averageOrderValue: acc[ch].count > 0 ? Math.round(acc[ch].revenue / acc[ch].count) : 0,
    sharePercent: totalRev > 0 ? Math.round((acc[ch].revenue / totalRev) * 1000) / 10 : 0,
  }));
}

/**
 * Calculates daily sales trend in Vietnam timezone (UTC+7).
 */
export function calculateDailySales(orders: RawOrderForRevenue[]): DailySalesBucket[] {
  const vnOffsetMs = 7 * 60 * 60 * 1000;
  const map = new Map<string, DailySalesBucket>();

  for (const ord of orders) {
    const parsed = new Date(ord.created_at);
    if (Number.isNaN(parsed.getTime())) continue;
    const vnDate = new Date(parsed.getTime() + vnOffsetMs);
    const y = vnDate.getUTCFullYear();
    const m = String(vnDate.getUTCMonth() + 1).padStart(2, '0');
    const d = String(vnDate.getUTCDate()).padStart(2, '0');
    const dateKey = `${y}-${m}-${d}`;
    const label = `${d}/${m}`;

    const bucket = map.get(dateKey) || {
      date: dateKey,
      label,
      orderCount: 0,
      grossSales: 0,
      discounts: 0,
      netRevenue: 0,
      cancelledCount: 0,
      refundedAmount: 0,
    };

    const subtotal = Math.max(0, Number(ord.subtotal) || 0);
    const totalDue = Math.max(0, Number(ord.total_due) || 0);
    const discountTotal =
      Math.max(0, Number(ord.discount_amount) || 0) + Math.max(0, Number(ord.points_used) || 0);

    if (ord.status === 'CONFIRMED') {
      if (isUnsettledGrabCounterTicket(ord)) {
        continue;
      }
      bucket.orderCount++;
      bucket.grossSales += subtotal;
      bucket.discounts += discountTotal;
      bucket.netRevenue += totalDue;
    } else if (ord.status === 'CANCELLED') {
      bucket.cancelledCount++;
      bucket.refundedAmount += totalDue;
    }

    map.set(dateKey, bucket);
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Reconciles Net Sales Revenue with Store Cashbook Inflows & Expenses.
 */
export function calculateNetOperatingCashflow(
  summary: Pick<RevenueSummaryResult, 'orderRevenue'>,
  cashbook: Pick<CashbookSummary, 'totalIn' | 'totalOut'>
): NetOperatingCashflowBreakdown {
  const grossSales = Math.max(0, summary.orderRevenue.grossSales || 0);
  const totalDiscounts =
    Math.max(0, summary.orderRevenue.discounts || 0) +
    Math.max(0, summary.orderRevenue.pointsDiscount || 0);
  const netSalesRevenue = Math.max(0, summary.orderRevenue.netRevenue || 0);
  const storeReceiptInflows = Math.max(0, cashbook.totalIn || 0);
  const storeExpenseOutflows = Math.max(0, cashbook.totalOut || 0);
  const netOperatingCashflow = netSalesRevenue - storeExpenseOutflows;
  const expenseToRevenueRatio =
    netSalesRevenue > 0 ? Math.round((storeExpenseOutflows / netSalesRevenue) * 1000) / 10 : 0;

  return {
    grossSales,
    totalDiscounts,
    netSalesRevenue,
    storeReceiptInflows,
    storeExpenseOutflows,
    netOperatingCashflow,
    expenseToRevenueRatio,
  };
}

/**
 * Calculates hourly sales from 06:00 to 22:00.
 */
export function calculateHourlySales(orders: RawOrderForRevenue[]): HourlySalesBucket[] {
  const hours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
  const map = new Map<number, { count: number; rev: number }>();
  hours.forEach((h) => map.set(h, { count: 0, rev: 0 }));

  for (const ord of orders) {
    if (ord.status !== 'CONFIRMED') continue;
    if (isUnsettledGrabCounterTicket(ord)) continue;
    const d = new Date(ord.created_at);
    const vnHour = (d.getUTCHours() + 7) % 24;
    if (map.has(vnHour)) {
      const curr = map.get(vnHour)!;
      curr.count++;
      curr.rev += ord.total_due;
    }
  }

  return hours.map((h) => ({
    hourLabel: `${String(h).padStart(2, '0')}:00`,
    orderCount: map.get(h)?.count || 0,
    revenue: map.get(h)?.rev || 0,
  }));
}

/**
 * Calculates complete revenue metrics with UNIFIED Money account (Gộp chung tiền mặt và QR).
 */
export function calculateRevenueSummary(
  orders: RawOrderForRevenue[],
  cashInput: CashReconciliationInput = { openingCash: 0 }
): RevenueSummaryResult {
  let grossSales = 0;
  let discounts = 0;
  let pointsDiscount = 0;
  let netRevenue = 0;
  let completedOrdersCount = 0;
  let pendingOrdersCount = 0;
  let cancelledOrdersCount = 0;

  let totalCollected = 0;
  let counterCollected = 0;
  let grabSettledCollected = 0;
  let totalRefunded = 0;
  let counterRefunded = 0;
  let pointsRefunded = 0;
  let addonRevenue = 0;
  let addonCount = 0;

  for (const ord of orders) {
    const subtotal = Math.max(0, Number(ord.subtotal) || 0);
    const totalDue = Math.max(0, Number(ord.total_due) || 0);
    const pointsUsed = Math.max(0, Number(ord.points_used) || 0);
    const discountAmount = Math.max(0, Number(ord.discount_amount) || 0);
    const isGrab = isGrabChannelOrder(ord);

    if (ord.status === 'CONFIRMED') {
      if (isUnsettledGrabCounterTicket(ord)) {
        // Counter ticket only printed 50x30mm Grab sticker & deducted inventory; revenue comes from CSV settlement.
        continue;
      }
      completedOrdersCount++;
      grossSales += subtotal;
      discounts += discountAmount;
      pointsDiscount += pointsUsed;
      netRevenue += totalDue;
      totalCollected += totalDue;
      if (isGrab) {
        grabSettledCollected += totalDue; // Paid via Grab bank settlement, NEVER into physical cash drawer
      } else {
        counterCollected += totalDue; // Unified counter Money account
      }
      for (const it of ord.items || []) {
        const toppingMetrics = extractOrderItemToppingMetrics(it);
        addonRevenue += toppingMetrics.toppingRevenue;
        addonCount += toppingMetrics.toppingCount;
      }
    } else if (ord.status === 'PENDING') {
      pendingOrdersCount++;
    } else if (ord.status === 'CANCELLED') {
      cancelledOrdersCount++;
      pointsRefunded += pointsUsed;
      if (totalDue > 0) {
        totalRefunded += totalDue;
        if (!isGrab) {
          counterRefunded += totalDue;
        }
      }
    }
  }

  const averageOrderValue = completedOrdersCount > 0 ? Math.round(netRevenue / completedOrdersCount) : 0;

  // Physical counter cash drawer reconciliation (excludes Grab bank settlements)
  const openingCash = Math.max(0, Math.floor(cashInput.openingCash || 0));
  const cashPayouts = Math.max(0, Math.floor(cashInput.cashPayouts || 0));
  const expectedCash = openingCash + counterCollected - counterRefunded - cashPayouts;

  const actualCash =
    cashInput.actualCashCounted !== undefined && cashInput.actualCashCounted !== null
      ? Math.max(0, Math.floor(cashInput.actualCashCounted))
      : expectedCash;

  const cashVariance = actualCash - expectedCash;
  const varianceStatus: VarianceStatus =
    cashVariance === 0 ? 'BALANCED' : cashVariance > 0 ? 'SURPLUS' : 'SHORTAGE';

  const bestSellers = calculateBestSellers(orders);
  const hourlySales = calculateHourlySales(orders);
  const dailySales = calculateDailySales(orders);
  const categoryRevenue = calculateCategoryRevenue(orders);
  const channelBreakdown = calculateChannelBreakdown(orders);

  return {
    metrics: {
      paidOrderRevenue: netRevenue,
      orderCount: completedOrdersCount,
      totalMoneyCollected: totalCollected,
      actualCash,
      bankTransferAmount: grabSettledCollected,
    },
    orderRevenue: {
      grossSales,
      discounts,
      pointsDiscount,
      netRevenue,
      averageOrderValue,
      addonRevenue,
      addonCount,
    },
    collection: {
      cashCollected: counterCollected,
      bankTransferCollected: grabSettledCollected,
      ewalletCollected: 0,
      totalCollected,
    },
    refunds: {
      totalRefunded,
      cashRefunded: counterRefunded,
      bankTransferRefunded: Math.max(0, totalRefunded - counterRefunded),
      pointsRefunded,
      cancelledOrderCount: cancelledOrdersCount,
    },
    cashReconciliation: {
      openingCash,
      cashSales: counterCollected,
      cashRefunds: counterRefunded,
      cashPayouts,
      expectedCash,
      actualCash,
      cashVariance,
      varianceStatus,
    },
    bestSellers,
    hourlySales,
    dailySales,
    categoryRevenue,
    channelBreakdown,
    totalOrdersPlaced: orders.length,
    completedOrdersCount,
    pendingOrdersCount,
    cancelledOrdersCount,
  };
}

/**
 * Returns ISO date strings for a given date range preset in Vietnam timezone (UTC+7).
 */
export function getDateRangeBoundaries(
  preset: DateRangePreset,
  customFrom?: string,
  customTo?: string,
  now: Date = new Date()
): { from: string; to: string; label: string } {
  const vnOffsetMs = 7 * 60 * 60 * 1000;
  const vnDate = new Date(now.getTime() + vnOffsetMs);
  const year = vnDate.getUTCFullYear();
  const month = vnDate.getUTCMonth();
  const date = vnDate.getUTCDate();

  const createIsoUtcFromVnDate = (y: number, m: number, d: number, hour: number, min: number, sec: number, ms: number) => {
    const localMs = Date.UTC(y, m, d, hour, min, sec, ms);
    return new Date(localMs - vnOffsetMs).toISOString();
  };

  switch (preset) {
    case 'ALL_TIME': {
      return {
        from: '2026-01-01T00:00:00.000Z',
        to: createIsoUtcFromVnDate(year + 1, 11, 31, 23, 59, 59, 999),
        label: 'Toàn thời gian (Lũy kế)',
      };
    }
    case 'YESTERDAY': {
      const yesterday = date - 1;
      return {
        from: createIsoUtcFromVnDate(year, month, yesterday, 0, 0, 0, 0),
        to: createIsoUtcFromVnDate(year, month, yesterday, 23, 59, 59, 999),
        label: 'Hôm qua',
      };
    }
    case 'LAST_7_DAYS': {
      return {
        from: createIsoUtcFromVnDate(year, month, date - 6, 0, 0, 0, 0),
        to: createIsoUtcFromVnDate(year, month, date, 23, 59, 59, 999),
        label: '7 ngày qua',
      };
    }
    case 'THIS_MONTH': {
      return {
        from: createIsoUtcFromVnDate(year, month, 1, 0, 0, 0, 0),
        to: createIsoUtcFromVnDate(year, month, date, 23, 59, 59, 999),
        label: 'Tháng này',
      };
    }
    case 'CUSTOM': {
      if (customFrom && customTo && /^\d{4}-\d{2}-\d{2}$/.test(customFrom) && /^\d{4}-\d{2}-\d{2}$/.test(customTo)) {
        const [fy, fm, fd] = customFrom.split('-').map(Number);
        const [ty, tm, td] = customTo.split('-').map(Number);
        return {
          from: createIsoUtcFromVnDate(fy, fm - 1, fd, 0, 0, 0, 0),
          to: createIsoUtcFromVnDate(ty, tm - 1, td, 23, 59, 59, 999),
          label: `${customFrom} đến ${customTo}`,
        };
      }
      return {
        from: createIsoUtcFromVnDate(year, month, date, 0, 0, 0, 0),
        to: createIsoUtcFromVnDate(year, month, date, 23, 59, 59, 999),
        label: 'Hôm nay',
      };
    }
    case 'TODAY':
    default: {
      return {
        from: createIsoUtcFromVnDate(year, month, date, 0, 0, 0, 0),
        to: createIsoUtcFromVnDate(year, month, date, 23, 59, 59, 999),
        label: 'Hôm nay',
      };
    }
  }
}

// ── Domain Validators for Cashbook & Shifts ──

const VALID_CASH_CATEGORIES = new Set<CashTransactionCategory>([
  'RAW_MATERIAL',
  'PACKAGING',
  'UTILITIES',
  'SALARY_ADVANCE',
  'SHIPPING',
  'OPENING_FLOAT',
  'BANK_DEPOSIT',
  'GRAB_ADS',
  'OTHER',
]);

export function validateCashTransactionInput(input: {
  type?: string;
  category?: string;
  amount?: number;
  paymentMethod?: string;
  recipientPayer?: string;
  notes?: string;
}): {
  type: CashTransactionType;
  category: CashTransactionCategory;
  amount: number;
  paymentMethod: 'CASH' | 'BANK_TRANSFER';
  recipientPayer: string;
  notes?: string;
} {
  const type = String(input.type || '').toUpperCase();
  if (type !== 'RECEIPT' && type !== 'PAYMENT') {
    throw new Error('Loại phiếu sổ quỹ phải là Phiếu Thu (RECEIPT) hoặc Phiếu Chi (PAYMENT).');
  }

  const rawCategory = String(input.category || 'OTHER').toUpperCase() as CashTransactionCategory;
  const category: CashTransactionCategory = VALID_CASH_CATEGORIES.has(rawCategory) ? rawCategory : 'OTHER';

  const amount = Math.floor(Number(input.amount) || 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Số tiền giao dịch phải là số nguyên dương lớn hơn 0đ.');
  }

  const recipientPayer = String(input.recipientPayer || '').trim();
  if (recipientPayer.length < 2) {
    throw new Error('Vui lòng nhập tên người nhận hoặc người nộp tiền (ít nhất 2 ký tự).');
  }

  const paymentMethod: 'CASH' | 'BANK_TRANSFER' =
    String(input.paymentMethod || '').toUpperCase() === 'BANK_TRANSFER' ? 'BANK_TRANSFER' : 'CASH';

  const notes = typeof input.notes === 'string' && input.notes.trim() ? input.notes.trim() : undefined;

  return {
    type,
    category,
    amount,
    paymentMethod,
    recipientPayer,
    notes,
  };
}

export function validateVoidTransactionInput(input: {
  transactionId?: string;
  reason?: string;
}): { transactionId: string; reason: string } {
  const transactionId = String(input.transactionId || '').trim();
  if (!transactionId) {
    throw new Error('Thiếu mã định danh phiếu cần hủy.');
  }
  const reason = String(input.reason || '').trim();
  if (reason.length < 3) {
    throw new Error('Vui lòng nhập lý do hủy phiếu (ít nhất 3 ký tự).');
  }
  return { transactionId, reason };
}

export function validateShiftOpenInput(input: {
  shiftName?: string;
  openingCash?: number;
  notes?: string;
}): { shiftName: string; openingCash: number; notes?: string } {
  const shiftName = String(input.shiftName || '').trim();
  if (shiftName.length < 2) {
    throw new Error('Tên ca bán hàng phải có ít nhất 2 ký tự.');
  }
  const rawCash = Number(input.openingCash ?? 0);
  if (!Number.isFinite(rawCash) || rawCash < 0) {
    throw new Error('Tiền thối đầu ca phải là số nguyên không âm (VND).');
  }
  const openingCash = Math.round(rawCash);
  const notes = typeof input.notes === 'string' && input.notes.trim() ? input.notes.trim() : undefined;
  return { shiftName, openingCash, notes };
}

export function validateShiftCloseInput(input: {
  expectedCash: number;
  actualCash: number;
  cashRetained?: number;
  notes?: string;
}): { actualCash: number; cashRetained: number; notes?: string } {
  const expectedCash = Math.max(0, Math.round(Number(input.expectedCash) || 0));
  const rawActual = Number(input.actualCash);
  if (!Number.isFinite(rawActual) || rawActual < 0) {
    throw new Error('Tiền thực tế kiểm đếm phải là số nguyên không âm (VND).');
  }
  const actualCash = Math.round(rawActual);

  const rawRetained = Number(input.cashRetained ?? 0);
  if (!Number.isFinite(rawRetained) || rawRetained < 0) {
    throw new Error('Tiền giữ lại két cho ca sau phải là số nguyên không âm (VND).');
  }
  const cashRetained = Math.round(rawRetained);

  if (cashRetained > actualCash) {
    throw new Error('Tiền giữ lại két cho ca sau không được vượt quá tiền mặt thực tế kiểm đếm.');
  }

  const trimmedNotes = typeof input.notes === 'string' ? input.notes.trim() : '';
  if (actualCash !== expectedCash && trimmedNotes.length < 3) {
    throw new Error(
      'Khi két tiền bị lệch (Thừa/Thiếu), bắt buộc phải nhập lý do giải trình trước khi chốt ca.'
    );
  }

  return {
    actualCash,
    cashRetained,
    notes: trimmedNotes || undefined,
  };
}
