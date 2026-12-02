import { PRINT_EVENT } from '../config/constants';
import { escapeHtml, formatCurrency } from './format';

/** Ask the always-mounted <PrintView /> to render a receipt and print it. */
export function printBill(order, settings) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(PRINT_EVENT, { detail: { type: 'bill', order, settings } }),
  );
}

export function printKOT(order, settings) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(PRINT_EVENT, { detail: { type: 'kot', order, settings } }),
  );
}

export function requestPrint(type, order, settings) {
  if (type === 'kot') printKOT(order, settings);
  else printBill(order, settings);
}

export function buildUpiUri({ upiId, shopName, amount, token }) {
  if (!upiId) return '';
  const params = new URLSearchParams({
    pa: upiId,
    pn: shopName || 'KASHI',
    am: String(Number(amount) || 0),
    cu: 'INR',
    tn: `Order ${token || ''}`.trim(),
  });
  return `upi://pay?${params.toString()}`;
}

/** Hidden iframe printer used for QR posters and any simple HTML document. */
export function printHtmlDocument(html, { widthMm = 80 } = {}) {
  if (typeof document === 'undefined') return;
  const iframe = document.createElement('iframe');
  iframe.setAttribute('title', 'KASHI print view');
  iframe.style.cssText =
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;';
  const cleanup = () => {
    try {
      iframe.remove();
    } catch {
      // Already removed.
    }
  };
  iframe.srcdoc = html.replace(
    '</head>',
    `<style>@page{size:${Number(widthMm) || 80}mm auto;margin:0;}html,body{margin:0;}</style></head>`,
  );
  iframe.onload = () => {
    try {
      const frameWindow = iframe.contentWindow;
      frameWindow.focus();
      frameWindow.addEventListener('afterprint', cleanup, { once: true });
      window.setTimeout(() => {
        try {
          frameWindow.print();
        } catch {
          cleanup();
        }
      }, 350);
    } catch {
      cleanup();
    }
  };
  document.body.appendChild(iframe);
  window.setTimeout(cleanup, 60000);
}

export function buildQrPosterHtml({ shopName, tagline, address, phone, table, qrSvg }) {
  const safeShop = escapeHtml(shopName || 'KASHI');
  const safeTagline = escapeHtml(tagline || 'CHAAT, SWEETS & CHAI');
  const safeAddress = escapeHtml(address || '');
  const safePhone = escapeHtml(phone || '');
  const safeTable = escapeHtml(table || '1');
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${safeShop} · Table ${safeTable} QR</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@500;700&display=swap" rel="stylesheet" />
<style>
  @page { size: A5 portrait; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #C8001A; }
  body { font-family: 'DM Sans', sans-serif; }
  .poster { width: 148mm; min-height: 210mm; padding: 11mm; background: #C8001A; color: #FFF8E7; display: flex; flex-direction: column; position: relative; overflow: hidden; }
  .poster:before { content: ''; position: absolute; width: 75mm; height: 75mm; border: 1.5px solid rgba(255,248,231,.28); border-radius: 50%; right: -28mm; top: -28mm; box-shadow: 0 0 0 8mm rgba(255,248,231,.03), 0 0 0 16mm rgba(255,248,231,.025); }
  .brand { font-family: 'Anton', Impact, sans-serif; text-transform: uppercase; font-size: 30mm; line-height: .8; letter-spacing: -.02em; margin: 0; }
  .tagline { margin-top: 3mm; font-size: 3.2mm; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; opacity: .85; }
  .kicker { margin-top: 12mm; font-family: 'Anton', Impact, sans-serif; font-size: 5mm; letter-spacing: .06em; opacity: .9; }
  .card { margin-top: 4mm; background: #FFF8E7; color: #111; border-radius: 8mm; padding: 8mm; text-align: center; transform: rotate(-1.3deg); }
  .card .table { font-family: 'Anton', Impact, sans-serif; font-size: 12mm; line-height: 1; margin: 0; }
  .qr { width: 68mm; height: 68mm; margin: 5mm auto; display: flex; align-items: center; justify-content: center; }
  .qr svg { width: 100%; height: 100%; }
  .scan { display: inline-block; background: #111; color: #FFF8E7; padding: 3mm 8mm; border-radius: 999px; font-family: 'Anton', Impact, sans-serif; font-size: 5mm; letter-spacing: .06em; }
  .footer { margin-top: auto; padding-top: 8mm; font-size: 2.8mm; line-height: 1.5; opacity: .84; display: flex; justify-content: space-between; gap: 6mm; }
  .footer strong { display: block; color: #111; background: #FFF8E7; width: fit-content; padding: 1.3mm 3mm; border-radius: 999px; font-size: 2.3mm; letter-spacing: .12em; margin-bottom: 2mm; }
  .stamp { position: absolute; right: 9mm; bottom: 34mm; width: 28mm; height: 28mm; border: 1px dashed rgba(255,248,231,.6); border-radius: 50%; display: grid; place-items: center; font-family: 'Anton', Impact, sans-serif; font-size: 4mm; transform: rotate(12deg); }
</style>
</head>
<body>
  <main class="poster">
    <h1 class="brand">${safeShop}</h1>
    <div class="tagline">${safeTagline}</div>
    <div class="kicker">POINT. TAP. EAT.</div>
    <section class="card">
      <p class="table">TABLE ${safeTable}</p>
      <div class="qr">${qrSvg || ''}</div>
      <div class="scan">SCAN TO ORDER</div>
    </section>
    <div class="stamp">${safeShop}<br/>GOOD<br/>MOOD</div>
    <footer class="footer">
      <div><strong>FIND US</strong>${safeAddress || 'Your neighbourhood chaat shop'}<br/>${safePhone ? `Call ${safePhone}` : ''}</div>
      <div style="text-align:right">Fresh food,<br/>fast tokens.<br/>Powered by KASHI</div>
    </footer>
  </main>
</body>
</html>`;
}

export function formatReceiptMoney(value) {
  return formatCurrency(value).replace('₹', 'Rs. ');
}
