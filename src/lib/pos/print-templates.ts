import QRCode from 'qrcode';
import { formatVND } from '@/data/menu';
import {
  GRAB_DIRECT_WEB_QR_URL,
  allocateOrderCupStickers,
  buildCupQrScanUrl,
  type CupQrTokenMeta,
  type FulfillmentStatus,
} from './domain';

export interface PrintablePosOrder {
  orderCode: string;
  channel?: string;
  orderType: string;
  grabShortOrderId?: string;
  paymentMethod: string;
  subtotal: number;
  discountAmount: number;
  discountPercent: number;
  discountReason?: string;
  pointsUsed: number;
  shippingFee?: number;
  customerAddress?: string;
  totalDue: number;
  amountReceived: number;
  changeDue: number;
  customerName: string;
  customerPhone: string;
  cashierName: string;
  note: string;
  fulfillmentStatus?: FulfillmentStatus;
  pointsEarned?: number;
  memberPointBalance?: number;
  cupQrTokens?: CupQrTokenMeta[];
  createdAt: string;
  items: {
    productName: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    optionsSummary: string;
  }[];
}

function renderQrSvg(text: string): string {
  try {
    const qr = QRCode.create(text, { errorCorrectionLevel: 'L' });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const quiet = 1;
    const total = size + quiet * 2;
    let paths = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (data[r * size + c]) {
          paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" class="qr-svg"><rect width="${total}" height="${total}" fill="#FFFFFF"/><path d="${paths}" fill="#000000"/></svg>`;
  } catch {
    return '';
  }
}

export interface PrintLocationMeta {
  locationName?: string;
  address?: string;
  phone?: string;
  receiptFooter?: string;
}

const ORDER_TYPE_LABEL: Record<string, string> = {
  TAKEAWAY: 'Mang đi (Takeaway)',
  DINE_IN: 'Dùng tại quán (Dine-in)',
  DELIVERY: 'Giao hàng (Delivery)',
  GRABFOOD: 'GrabFood',
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  CASH: 'Tiền',
  BANK_TRANSFER: 'Tiền',
  EWALLET: 'Tiền',
};

function resolveLocationMeta(locationNameOrMeta?: string | PrintLocationMeta): {
  locationName: string;
  address: string;
  phone: string;
  receiptFooter: string;
} {
  if (typeof locationNameOrMeta === 'string') {
    return {
      locationName: locationNameOrMeta || 'Ủ LAB — Quầy Chính',
      address: '',
      phone: '',
      receiptFooter: '',
    };
  }
  return {
    locationName: locationNameOrMeta?.locationName || 'Ủ LAB — Quầy Chính',
    address: locationNameOrMeta?.address || '',
    phone: locationNameOrMeta?.phone || '',
    receiptFooter: locationNameOrMeta?.receiptFooter || '',
  };
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generate printable HTML for Tem Dán Ly 50mm × 30mm (Barista Info + Single-Use Loyalty QR).
 * Each cup receives its own 50×30mm landscape sticker containing drink/bar info on the left
 * and a scannable QR code (`https://ulabbrew.com/scan?<CODE>`) on the right.
 */
export function buildBaristaTicketHtml(
  order: PrintablePosOrder,
  locationNameOrMeta: string | PrintLocationMeta = 'Ủ LAB — Quầy Chính'
): string {
  const loc = resolveLocationMeta(locationNameOrMeta);
  const timeStr = new Date(order.createdAt).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });

  const cups: CupQrTokenMeta[] =
    order.cupQrTokens && order.cupQrTokens.length > 0
      ? order.cupQrTokens
      : allocateOrderCupStickers({
          items: order.items.map((it) => ({
            productName: it.productName,
            sizeLabel: it.sizeLabel,
            quantity: it.quantity,
            unitPrice: it.unitPrice,
            optionsSummary: it.optionsSummary || '100% đường · 100% đá',
          })),
          subtotal: order.subtotal,
          discountAmount: order.discountAmount,
          pointsUsed: order.pointsUsed,
          codeGenerator: () => '',
        });

  const isGrab =
    String(order.channel || '').toUpperCase() === 'GRAB' ||
    String(order.orderType || '').toUpperCase() === 'GRABFOOD' ||
    String(order.orderCode || '').toUpperCase().startsWith('GRB-') ||
    String(order.orderCode || '').toUpperCase().startsWith('GFS-');

  const shortType = isGrab
    ? 'GRABFOOD'
    : order.orderType === 'DINE_IN'
      ? 'Tại quán'
      : order.orderType === 'DELIVERY'
        ? 'Giao hàng'
        : 'Mang đi';

  const topOrderLabel = isGrab
    ? order.grabShortOrderId
      ? `GRAB #${order.grabShortOrderId}`
      : `GRAB #${order.orderCode}`
    : `#${order.orderCode}`;

  const cupsHtml = cups
    .map((cup) => {
      const scanUrl = isGrab ? GRAB_DIRECT_WEB_QR_URL : cup.code ? buildCupQrScanUrl(cup.code) : '';
      const qrSvg = scanUrl ? renderQrSvg(scanUrl) : '';
      const rightPanel = isGrab
        ? `
          <div class="qr-col">
            ${qrSvg}
            <div class="qr-brand">ulabbrew.com</div>
            <div class="qr-code">Đặt trực tiếp<br/>ưu đãi hơn</div>
          </div>
        `
        : qrSvg
          ? `
          <div class="qr-col">
            ${qrSvg}
            <div class="qr-brand">ulabbrew.com</div>
            <div class="qr-code">${escapeHtml(cup.code)}</div>
          </div>
        `
          : `
          <div class="qr-col no-qr">
            <div class="no-qr-title">${order.pointsUsed > 0 ? 'ĐÃ DÙNG VÍ' : 'KHÔNG TÍCH'}</div>
            <div class="no-qr-sub">Không tích<br/>điểm mới</div>
          </div>
        `;

      return `
      <div class="cup-sticker">
        <div class="info-col">
          <div class="cup-top">
            <span class="order-code">${escapeHtml(topOrderLabel)}</span>
            <span class="cup-seq">Ly ${cup.cupIndex}/${cup.totalCups}</span>
          </div>
          <div class="order-meta">${escapeHtml(shortType)} · ${escapeHtml(timeStr)}</div>
          <div class="drink-name">${escapeHtml(cup.productName)} <span class="drink-size">Size ${escapeHtml(cup.sizeLabel)}</span></div>
          <div class="drink-options">${escapeHtml(cup.optionsSummary || '100% đường · 100% đá')}</div>
          ${order.note ? `<div class="order-note">GC: ${escapeHtml(order.note)}</div>` : ''}
          <div class="cup-footer">${escapeHtml(loc.locationName)} · ${escapeHtml(isGrab ? 'GrabFood' : order.customerName)}</div>
        </div>
        ${rightPanel}
      </div>
    `;
    })
    .join('');

  return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="utf-8" />
      <title>Tem Ly 50x30 #${escapeHtml(order.orderCode)} - Ủ LAB</title>
      <style>
        @page {
          size: 50mm 30mm;
          margin: 0;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
          color: #000000;
          background: #FFFFFF;
        }
        .cup-sticker {
          width: 50mm;
          height: 30mm;
          padding: 1.5mm;
          display: flex;
          gap: 1.2mm;
          align-items: stretch;
          overflow: hidden;
          page-break-after: always;
          break-after: page;
        }
        .cup-sticker:last-child {
          page-break-after: auto;
          break-after: auto;
        }
        .info-col {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          border-right: 0.25mm dashed #9CA3AF;
          padding-right: 1.2mm;
        }
        .cup-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1mm;
        }
        .order-code {
          font-size: 6.2pt;
          font-weight: 900;
          font-family: monospace;
          white-space: nowrap;
        }
        .cup-seq {
          font-size: 5.8pt;
          font-weight: 800;
          background: #000000;
          color: #FFFFFF;
          padding: 0.3mm 1mm;
          border-radius: 0.6mm;
          white-space: nowrap;
        }
        .order-meta {
          font-size: 5.3pt;
          font-weight: 600;
          color: #374151;
          line-height: 1.1;
        }
        .drink-name {
          font-size: 7.4pt;
          font-weight: 900;
          line-height: 1.12;
          max-height: 7.5mm;
          overflow: hidden;
        }
        .drink-size {
          font-size: 6.4pt;
          font-weight: 800;
          white-space: nowrap;
        }
        .drink-options {
          font-size: 5.6pt;
          font-weight: 700;
          line-height: 1.15;
          max-height: 6.5mm;
          overflow: hidden;
        }
        .order-note {
          font-size: 5.2pt;
          font-weight: 700;
          line-height: 1.1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cup-footer {
          font-size: 4.8pt;
          color: #4B5563;
          border-top: 0.2mm dotted #9CA3AF;
          padding-top: 0.4mm;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .qr-col {
          width: 15.8mm;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }
        .qr-svg {
          width: 14.8mm;
          height: 14.8mm;
          display: block;
        }
        .qr-brand {
          font-size: 4.4pt;
          font-weight: 800;
          line-height: 1.1;
          margin-top: 0.4mm;
        }
        .qr-code {
          font-size: 4.1pt;
          font-family: monospace;
          font-weight: 700;
          line-height: 1.1;
          word-break: break-all;
        }
        .qr-col.no-qr {
          border: 0.25mm solid #000000;
          border-radius: 0.8mm;
          padding: 0.8mm;
        }
        .no-qr-title {
          font-size: 5.2pt;
          font-weight: 900;
          margin-bottom: 0.6mm;
        }
        .no-qr-sub {
          font-size: 4.6pt;
          line-height: 1.15;
          color: #374151;
        }
        @media screen {
          body {
            background: #E5E7EB;
            padding: 8mm;
            display: flex;
            flex-direction: column;
            gap: 4mm;
            align-items: center;
          }
          .cup-sticker {
            background: #FFFFFF;
            box-shadow: 0 2px 6px rgba(0,0,0,0.18);
          }
        }
      </style>
    </head>
    <body>
      ${cupsHtml}
      <script>
        window.onload = function() {
          window.focus();
          window.print();
          window.close();
        };
      </script>
    </body>
    </html>
  `;
}

/**
 * Generate printable HTML for Biên Nhận Thanh Toán (Customer Thermal Receipt 80mm).
 */
export function buildCustomerReceiptHtml(
  order: PrintablePosOrder,
  _qrDataUrl?: string,
  locationNameOrMeta: string | PrintLocationMeta = 'Ủ LAB — Quầy Chính'
): string {
  const loc = resolveLocationMeta(locationNameOrMeta);
  void _qrDataUrl;
  const timeStr = new Date(order.createdAt).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const rowsHtml = order.items
    .map(
      (it) => `
      <tr>
        <td class="item-col">
          <div class="item-name">${escapeHtml(it.productName)} (${escapeHtml(it.sizeLabel)})</div>
          ${it.optionsSummary ? `<div class="item-opt">${escapeHtml(it.optionsSummary)}</div>` : ''}
        </td>
        <td class="qty-col">${it.quantity}</td>
        <td class="price-col">${formatVND(it.unitPrice)}</td>
        <td class="total-col">${formatVND(it.subtotal)}</td>
      </tr>
    `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="utf-8" />
      <title>Biên Nhận #${escapeHtml(order.orderCode)} - Ủ LAB</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 2mm;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          width: 72mm;
          margin: 0 auto;
          padding: 2mm 0;
          color: #111827;
          background: #FFFFFF;
          font-size: 9pt;
          line-height: 1.4;
        }
        .header {
          text-align: center;
          border-bottom: 1.5px dashed #1E3932;
          padding-bottom: 3mm;
          margin-bottom: 3mm;
        }
        .brand {
          font-size: 14pt;
          font-weight: 900;
          letter-spacing: 0.06em;
          color: #1E3932;
        }
        .loc {
          font-size: 8.5pt;
          font-weight: 600;
          color: #4B5563;
        }
        .receipt-title {
          font-size: 11pt;
          font-weight: 800;
          margin-top: 2mm;
          text-transform: uppercase;
        }
        .meta {
          margin-bottom: 3mm;
          font-size: 8.5pt;
        }
        .meta-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 1mm;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 3mm;
        }
        th {
          border-top: 1px solid #111827;
          border-bottom: 1px solid #111827;
          padding: 1.5mm 0;
          font-size: 8pt;
          text-align: left;
        }
        td {
          padding: 1.5mm 0;
          vertical-align: top;
          border-bottom: 1px dotted #E5E7EB;
        }
        .item-name {
          font-weight: 700;
          font-size: 9pt;
        }
        .item-opt {
          font-size: 7.5pt;
          color: #4B5563;
        }
        .qty-col {
          text-align: center;
          width: 10mm;
          font-weight: 700;
        }
        .price-col {
          text-align: right;
          width: 16mm;
          font-size: 8pt;
        }
        .total-col {
          text-align: right;
          width: 18mm;
          font-weight: 700;
        }
        .summary {
          border-top: 1px dashed #111827;
          padding-top: 2mm;
          margin-bottom: 3mm;
        }
        .sum-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 1mm;
          font-size: 9pt;
        }
        .sum-total {
          font-size: 12pt;
          font-weight: 900;
          color: #1E3932;
          border-top: 1px solid #111827;
          border-bottom: 1px solid #111827;
          padding: 1.5mm 0;
          margin: 1.5mm 0;
        }
        .qr-box {
          text-align: center;
          border: 1px dashed #006241;
          border-radius: 6px;
          padding: 2.5mm;
          margin-top: 3mm;
        }
        .qr-img {
          width: 34mm;
          height: 34mm;
          margin: 1.5mm auto;
          display: block;
        }
        .footer {
          text-align: center;
          font-size: 8pt;
          color: #4B5563;
          margin-top: 3mm;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">Ủ LAB</div>
        <div class="loc">${escapeHtml(loc.locationName)}</div>
        ${loc.address ? `<div class="loc" style="font-size:7.5pt;margin-top:0.5mm;">${escapeHtml(loc.address)}</div>` : ''}
        ${loc.phone ? `<div class="loc" style="font-size:7.5pt;">Hotline: ${escapeHtml(loc.phone)}</div>` : ''}
        <div class="receipt-title">Biên Nhận Thanh Toán</div>
      </div>

      <div class="meta">
        <div class="meta-row"><span>Mã đơn:</span><strong>#${escapeHtml(order.orderCode)}</strong></div>
        <div class="meta-row"><span>Thời gian:</span><span>${escapeHtml(timeStr)}</span></div>
        <div class="meta-row"><span>Hình thức:</span><span>${escapeHtml(ORDER_TYPE_LABEL[order.orderType] || order.orderType)}</span></div>
        <div class="meta-row"><span>Thu ngân:</span><span>${escapeHtml(order.cashierName)}</span></div>
        <div class="meta-row"><span>Khách hàng:</span><span>${escapeHtml(order.customerName)}${order.customerPhone ? ` (${escapeHtml(order.customerPhone)})` : ''}</span></div>
        ${order.customerAddress ? `<div class="meta-row"><span>Địa chỉ / Hẹn:</span><span>${escapeHtml(order.customerAddress)}</span></div>` : ''}
      </div>

      <table>
        <thead>
          <tr>
            <th>Món</th>
            <th class="qty-col">SL</th>
            <th class="price-col">Đ.Giá</th>
            <th class="total-col">T.Tiền</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div class="summary">
        <div class="sum-row">
          <span>Tạm tính:</span>
          <span>${formatVND(order.subtotal)}</span>
        </div>
        ${
          order.discountAmount > 0
            ? `<div class="sum-row">
                <span>Giảm giá (${order.discountPercent}%${order.discountReason ? ` - ${escapeHtml(order.discountReason)}` : ''}):</span>
                <span>-${formatVND(order.discountAmount)}</span>
              </div>`
            : ''
        }
        ${
          order.pointsUsed > 0
            ? `<div class="sum-row">
                <span>Trừ điểm thành viên:</span>
                <span>-${formatVND(order.pointsUsed)}</span>
              </div>`
            : ''
        }
        ${
          (order.shippingFee || 0) > 0
            ? `<div class="sum-row">
                <span>Phí giao hàng (Ship):</span>
                <span>+${formatVND(order.shippingFee || 0)}</span>
              </div>`
            : ''
        }
        <div class="sum-row sum-total">
          <span>TỔNG THANH TOÁN:</span>
          <span>${formatVND(order.totalDue)}</span>
        </div>
        <div class="sum-row">
          <span>Phương thức:</span>
          <strong>${escapeHtml(PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod)}</strong>
        </div>
        <div class="sum-row">
          <span>Khách đưa:</span>
          <span>${formatVND(order.amountReceived)}</span>
        </div>
        <div class="sum-row">
          <span>Tiền thừa:</span>
          <strong>${formatVND(order.changeDue)}</strong>
        </div>
      </div>

      <div class="qr-box">
        <div><strong>Ủ LAB REWARDS® · TÍCH ĐIỂM SỐ ĐIỆN THOẠI</strong></div>
        ${
          order.pointsUsed > 0
            ? `<div style="font-size:8pt;margin-top:1mm;">Đã trừ tại quầy: <strong>-${formatVND(order.pointsUsed)}</strong></div>
               <div style="font-size:7.5pt;color:#4B5563;">Đơn có trừ tiền ví → Không tích điểm mới (0đ)${
                 order.memberPointBalance !== undefined ? ` · Ví còn: ${formatVND(order.memberPointBalance)}` : ''
               }</div>`
            : order.pointsEarned && order.pointsEarned > 0
              ? `<div style="font-size:8.5pt;margin-top:1mm;">Điểm cộng đơn này: <strong>+${formatVND(order.pointsEarned)}</strong></div>
                 ${
                   order.memberPointBalance !== undefined
                     ? `<div style="font-size:7.5pt;">Số dư ví hiện tại: <strong>${formatVND(order.memberPointBalance)}</strong></div>`
                     : ''
                 }`
              : `<div style="font-size:7.5pt;margin-top:1mm;">Đọc SĐT tại quầy để tích điểm 3% – 10% theo hạng thẻ và trừ tiền trực tiếp tại quầy.</div>`
        }
      </div>

      <div class="footer">
        ${
          loc.receiptFooter
            ? escapeHtml(loc.receiptFooter).replace(/\n/g, '<br/>')
            : 'Cảm ơn quý khách đã ghé Ủ LAB!<br/>Hẹn gặp lại quý khách lần sau.'
        }
      </div>

      <script>
        window.onload = function() {
          window.focus();
          window.print();
          window.close();
        };
      </script>
    </body>
    </html>
  `;
}

