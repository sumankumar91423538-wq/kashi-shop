import { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { PRINT_EVENT } from '../../config/constants';
import {
  buildUpiUri,
  formatReceiptMoney,
  printHtmlDocument,
} from '../../utils/printBill';
import { escapeHtml, formatCurrency, formatDateIST, formatTimeIST } from '../../utils/format';

const ORDER_TYPE_LABELS = {
  'dine-in': 'Dine-in',
  takeaway: 'Takeaway',
  'walk-in': 'Walk-in',
};

function receiptStyles(widthMm) {
  return `
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #fff; color: #111; }
    body { width: ${widthMm}mm; padding: 4mm 4.5mm 7mm; font-family: 'DM Sans', Arial, Helvetica, sans-serif; font-size: 9px; line-height: 1.42; }
    h1, h2, h3, p { margin: 0; }
    .brand { font-family: Anton, Impact, 'Arial Narrow', sans-serif; text-transform: uppercase; font-size: ${widthMm === '58' ? 25 : 32}px; letter-spacing: .01em; line-height: .86; text-align: center; }
    .tagline { text-align: center; font-size: 7px; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; margin-top: 2mm; }
    .meta { text-align: center; font-size: 7.5px; line-height: 1.5; margin-top: 2mm; color: #333; }
    .rule { border-top: 1px dashed #111; margin: 3mm 0; }
    .token-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 2mm; }
    .token-label { font-size: 7px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
    .token { font-family: Anton, Impact, sans-serif; font-size: ${widthMm === '58' ? 24 : 30}px; line-height: .9; }
    .type-pill { border: 1px solid #111; border-radius: 999px; padding: 1mm 2.4mm; font-size: 7px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
    .info-grid { display: grid; grid-template-columns: 1fr auto; gap: 1mm 4mm; font-size: 8px; margin-top: 2.5mm; }
    .info-grid .muted { color: #555; }
    .items { width: 100%; border-collapse: collapse; }
    .items th { font-size: 6.5px; letter-spacing: .1em; text-transform: uppercase; text-align: left; padding-bottom: 1.5mm; border-bottom: 1px solid #111; }
    .items th.num, .items td.num { text-align: right; }
    .items td { padding: 2mm 0; border-bottom: 1px dotted #bbb; vertical-align: top; font-size: 9px; }
    .items .qty { width: 8mm; font-weight: 700; }
    .items .line-total { white-space: nowrap; font-weight: 700; }
    .items .name { padding-right: 2mm; }
    .totals { width: 100%; margin-top: 2mm; font-size: 9px; }
    .totals td { padding: .8mm 0; }
    .totals td:last-child { text-align: right; font-weight: 700; }
    .totals .grand td { border-top: 1px solid #111; padding-top: 2mm; font-family: Anton, Impact, sans-serif; font-size: 18px; }
    .pay { margin-top: 2.5mm; font-size: 7.5px; }
    .qr-wrap { text-align: center; margin-top: 3mm; }
    .qr-wrap img { width: 30mm; height: 30mm; display: block; margin: 0 auto 1.5mm; }
    .qr-wrap p { font-size: 7px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
    .footer { margin-top: 4mm; text-align: center; font-size: 7.5px; line-height: 1.6; }
    .footer strong { display: block; font-family: Anton, Impact, sans-serif; font-size: 12px; letter-spacing: .06em; margin-bottom: 1mm; }
    .powered { margin-top: 3mm; padding-top: 2mm; border-top: 1px dashed #bbb; font-size: 6.5px; letter-spacing: .12em; text-transform: uppercase; color: #666; }
    .kot-head { text-align: center; border-bottom: 2px solid #111; padding-bottom: 3mm; margin-bottom: 3mm; }
    .kot-head .kicker { font-size: 8px; font-weight: 700; letter-spacing: .22em; }
    .kot-token { font-family: Anton, Impact, sans-serif; font-size: ${widthMm === '58' ? 36 : 48}px; line-height: .9; margin-top: 1mm; }
    .kot-time { font-size: 8px; font-weight: 700; letter-spacing: .08em; margin-top: 1.5mm; }
    .kot-meta { font-size: 8px; margin-top: 2mm; padding: 2mm; background: #f2f2f2; border-radius: 1.5mm; }
    .kot-items { width: 100%; border-collapse: collapse; margin-top: 2mm; }
    .kot-items td { padding: 2.6mm 0; border-bottom: 1px dashed #999; font-size: 11px; vertical-align: top; }
    .kot-items td:first-child { width: 11mm; font-family: Anton, Impact, sans-serif; font-size: 17px; }
    .note { margin-top: 3mm; padding: 2mm; border: 1px dashed #111; font-size: 8px; }
    .big-note { margin-top: 4mm; text-align: center; font-size: 7px; letter-spacing: .14em; text-transform: uppercase; color: #555; }
  `;
}

function buildBillHtml(order, settings = {}, qrData = '') {
  const widthMm = String(settings.receiptWidth) === '58' ? '58' : '80';
  const items = Array.isArray(order.items) ? order.items : [];
  const normalizedNote = String(order.tableNote || '').trim();
  const tableNumber = String(
    order.tableNumber || normalizedNote.match(/table\s*(\d{1,3})/i)?.[1] || '',
  );
  const noteIsJustTable =
    Boolean(tableNumber) && new RegExp(`^table\\s*${tableNumber}$`, 'i').test(normalizedNote);
  const tableNoteExtra = normalizedNote && !noteIsJustTable ? normalizedNote : '';
  const rows = items
    .map(
      (item) => `
        <tr>
          <td class="qty">${escapeHtml(String(item.qty))}×</td>
          <td class="name">${escapeHtml(item.name)}
            <div style="font-size:7px;color:#777;margin-top:.6mm">@ ${escapeHtml(formatReceiptMoney(item.price))}</div>
          </td>
          <td class="num line-total">${escapeHtml(
            formatReceiptMoney(Number(item.price || 0) * Number(item.qty || 0)),
          )}</td>
        </tr>`,
    )
    .join('');

  const totalRows = [
    ['Subtotal', order.subtotal],
    Number(order.tax) > 0 ? ['GST', order.tax] : null,
    Number(order.tip) > 0 ? ['Tip', order.tip] : null,
    Number(order.discount) > 0 ? ['Discount', -Math.abs(Number(order.discount))] : null,
  ]
    .filter(Boolean)
    .map(
      ([label, value]) =>
        `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(formatReceiptMoney(value))}</td></tr>`,
    )
    .join('');

  const upiId = String(settings.upiId || '').trim();

  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(settings.shopName || 'KASHI')} · ${escapeHtml(order.token || 'Bill')}</title>
<style>${receiptStyles(widthMm)}</style>
</head>
<body>
  <h1 class="brand">${escapeHtml(settings.shopName || 'KASHI')}</h1>
  <p class="tagline">${escapeHtml(settings.tagline || 'Chaat, sweets & chai')}</p>
  <div class="meta">
    ${settings.address ? `${escapeHtml(settings.address)}<br/>` : ''}
    ${settings.phone ? `Phone: ${escapeHtml(settings.phone)}` : ''}
    ${settings.gstin ? ` · GSTIN: ${escapeHtml(settings.gstin)}` : ''}
  </div>
  <div class="rule"></div>
  <div class="token-row">
    <div>
      <p class="token-label">Token</p>
      <p class="token">${escapeHtml(order.token || 'WALK-IN')}</p>
    </div>
    <span class="type-pill">${escapeHtml(ORDER_TYPE_LABELS[order.orderType] || 'Takeaway')}</span>
  </div>
  <div class="info-grid">
    <span class="muted">Date</span><span>${escapeHtml(formatDateIST(order.createdAt))}</span>
    <span class="muted">Time</span><span>${escapeHtml(formatTimeIST(order.createdAt))}</span>
    <span class="muted">Customer</span><span>${escapeHtml(order.customerName || 'Walk-in guest')}</span>
    ${order.phone ? `<span class="muted">Phone</span><span>${escapeHtml(order.phone)}</span>` : ''}
    ${tableNumber ? `<span class="muted">Table</span><span><strong>${escapeHtml(tableNumber)}</strong></span>` : ''}
    ${tableNoteExtra ? `<span class="muted">Note</span><span>${escapeHtml(tableNoteExtra)}</span>` : ''}
    <span class="muted">Payment</span><span>${escapeHtml(order.paymentMode || 'Cash')} · ${order.paymentStatus === 'paid' ? 'PAID' : 'PENDING'}</span>
  </div>
  <div class="rule"></div>
  <table class="items">
    <thead><tr><th>Qty</th><th>Item</th><th class="num">Amount</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <table class="totals">
    ${totalRows}
    <tr class="grand"><td>Total</td><td>${escapeHtml(formatReceiptMoney(order.total))}</td></tr>
  </table>
  <p class="pay">Payment mode: <strong>${escapeHtml(order.paymentMode || 'Cash')}</strong> · ${order.paymentStatus === 'paid' ? 'Paid in full' : 'Payment due at counter'}</p>
  ${
    upiId && qrData
      ? `<div class="qr-wrap"><img src="${qrData}" alt="UPI payment QR" /><p>Scan to pay · ${escapeHtml(upiId)}</p></div>`
      : ''
  }
  <div class="footer">
    <strong>${escapeHtml(settings.shopName || 'KASHI')} LOVES YOU</strong>
    ${escapeHtml('Thank you, visit again!')}<br/>
    ${escapeHtml('Prices inclusive of applicable taxes where shown.')}
    <div class="powered">Billed with KASHI POS · ${escapeHtml(order.source === 'counter' ? 'Counter' : 'Self order')}</div>
  </div>
</body>
</html>`;
}

function buildKotHtml(order, settings = {}) {
  const widthMm = String(settings.receiptWidth) === '58' ? '58' : '80';
  const items = Array.isArray(order.items) ? order.items : [];
  const normalizedNote = String(order.tableNote || '').trim();
  const tableNumber = String(
    order.tableNumber || normalizedNote.match(/table\s*(\d{1,3})/i)?.[1] || '',
  );
  const noteIsJustTable =
    Boolean(tableNumber) && new RegExp(`^table\\s*${tableNumber}$`, 'i').test(normalizedNote);
  const tableNoteExtra = normalizedNote && !noteIsJustTable ? normalizedNote : '';
  const rows = items
    .map(
      (item) => `
      <tr>
        <td>${escapeHtml(String(item.qty))}×</td>
        <td>${escapeHtml(item.name)}</td>
      </tr>`,
    )
    .join('');
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8" />
<title>KOT · ${escapeHtml(order.token || '')}</title>
<style>${receiptStyles(widthMm)}</style>
</head>
<body>
  <div class="kot-head">
    <p class="kicker">${escapeHtml(settings.shopName || 'KASHI')} · KITCHEN COPY</p>
    <p class="kot-token">${escapeHtml(order.token || 'WALK-IN')}</p>
    <p class="kot-time">${escapeHtml(formatTimeIST(order.createdAt))} · ${escapeHtml(formatDateIST(order.createdAt))}</p>
  </div>
  <div class="kot-meta">
    <strong>${escapeHtml(ORDER_TYPE_LABELS[order.orderType] || 'Takeaway')}</strong>
    · ${escapeHtml(order.customerName || 'Walk-in guest')}
    ${tableNumber ? `<br/>TABLE: <strong>${escapeHtml(tableNumber)}</strong>` : ''}
    ${tableNoteExtra ? `<br/>Note: <strong>${escapeHtml(tableNoteExtra)}</strong>` : ''}
  </div>
  <table class="kot-items"><tbody>${rows}</tbody></table>
  ${tableNoteExtra ? `<p class="note">NOTE: ${escapeHtml(tableNoteExtra)}</p>` : ''}
  <p class="big-note">No prices on this kitchen copy · FIRE WHEN READY</p>
  <div class="powered" style="text-align:center">KASHI POS · KOT</div>
</body>
</html>`;
}

function formatUpiAmount(amount) {
  return formatCurrency(amount).replace('₹', '');
}

export default function PrintView() {
  const [job, setJob] = useState(null);
  const qrRef = useRef(null);

  useEffect(() => {
    const onPrint = (event) => {
      const detail = event?.detail;
      if (!detail?.order || !detail?.type) return;
      setJob({ ...detail, key: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` });
    };
    window.addEventListener(PRINT_EVENT, onPrint);
    return () => window.removeEventListener(PRINT_EVENT, onPrint);
  }, []);

  const upiUri =
    job && job.type === 'bill' && job.settings?.upiId
      ? buildUpiUri({
          upiId: job.settings.upiId,
          shopName: job.settings.shopName,
          amount: job.order?.total,
          token: job.order?.token,
        })
      : '';

  useEffect(() => {
    if (!job) return undefined;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      let qrData = '';
      if (upiUri) {
        try {
          qrData = qrRef.current?.toDataURL('image/png') || '';
        } catch {
          qrData = '';
        }
      }
      const widthMm = Number(job.settings?.receiptWidth) || 80;
      const html =
        job.type === 'kot'
          ? buildKotHtml(job.order, job.settings)
          : buildBillHtml(job.order, job.settings, qrData);
      printHtmlDocument(html, { widthMm: widthMm === 58 ? 58 : 80 });
      setJob(null);
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [job, upiUri]);

  if (!job) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: -9999,
        top: 0,
        width: 1,
        height: 1,
        overflow: 'hidden',
        pointerEvents: 'none',
        opacity: 0,
      }}
    >
      {upiUri ? (
        <>
          <QRCodeCanvas ref={qrRef} value={upiUri} size={320} level="M" includeMargin bgColor="#FFFFFF" fgColor="#111111" />
          <span>{formatUpiAmount(job.order?.total)}</span>
        </>
      ) : null}
    </div>
  );
}
