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
  const hasPageRule = /@page\s*{/.test(html);
  iframe.srcdoc = hasPageRule
    ? html
    : html.replace(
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
  const safeAddress = escapeHtml(address || 'Your neighbourhood chaat shop');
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
<link href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@500;700;800&display=swap" rel="stylesheet" />
<style>
  @page { size: A5 portrait; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; background: #FFF8E7; }
  body { font-family: 'DM Sans', sans-serif; }
  .poster {
    width: 148mm; height: 210mm; position: relative; overflow: hidden;
    background: #FFF8E7; color: #111; display: flex; flex-direction: column;
  }
  .top {
    position: relative; height: 92mm; background: #C8001A; color: #FFF8E7;
    padding: 8mm 10mm 0; overflow: hidden; flex-shrink: 0;
  }
  .top:before {
    content: ''; position: absolute; inset: 0;
    background:
      radial-gradient(circle at 12% 18%, rgba(255,216,0,.22), transparent 18%),
      radial-gradient(circle at 85% 15%, rgba(255,248,231,.18), transparent 20%),
      radial-gradient(circle at 80% 82%, rgba(17,17,17,.16), transparent 24%);
  }
  .ring { position: absolute; border-radius: 50%; border: 1.4px solid rgba(255,248,231,.28); }
  .ring.a { width: 48mm; height: 48mm; right: -16mm; top: -14mm; }
  .ring.b { width: 30mm; height: 30mm; left: -10mm; bottom: 12mm; border-color: rgba(255,216,0,.35); }
  .dots { position: absolute; right: 10mm; top: 32mm; display: grid; grid-template-columns: repeat(5, 2mm); gap: 1.8mm; }
  .dots span { width: 2mm; height: 2mm; border-radius: 50%; background: rgba(255,248,231,.45); }
  .kicker {
    position: relative; display: inline-flex; align-items: center; gap: 1.5mm;
    background: #111; color: #FFF8E7; padding: 1.5mm 3mm; border-radius: 999px;
    font-size: 2.1mm; font-weight: 800; letter-spacing: .14em; text-transform: uppercase;
  }
  .kicker i { width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #FFD800; display: inline-block; }
  .brand {
    position: relative; margin: 3.5mm 0 0; font-family: 'Anton', Impact, sans-serif;
    font-size: 24mm; line-height: .82; letter-spacing: -.02em; text-transform: uppercase;
  }
  .tagline {
    position: relative; margin-top: 2mm; font-size: 2.7mm; font-weight: 800;
    letter-spacing: .18em; text-transform: uppercase; color: rgba(255,248,231,.88);
  }
  .headline {
    position: relative; margin-top: 5mm; max-width: 74mm;
    font-family: 'Anton', Impact, sans-serif; font-size: 8mm; line-height: .95; text-transform: uppercase;
  }
  .headline span { color: #FFD800; }
  .sub {
    position: relative; margin-top: 2mm; max-width: 70mm;
    font-size: 2.8mm; line-height: 1.4; font-weight: 600; color: rgba(255,248,231,.88);
  }
  .wave {
    position: absolute; left: 0; right: 0; bottom: -1px; height: 12mm; background: #FFF8E7;
    border-radius: 100% 100% 0 0 / 100% 100% 0 0;
  }
  .card-wrap { position: relative; margin: -14mm 10mm 0; flex-shrink: 0; }
  .card {
    background: #FFF8E7; color: #111; border: 1.2mm solid #111; border-radius: 7mm;
    padding: 5mm 5mm 4mm; box-shadow: 0 3mm 0 #111;
  }
  .table-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 3mm; }
  .table-label {
    font-size: 2.2mm; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; color: #C8001A;
  }
  .table-no {
    margin-top: 0.4mm; font-family: 'Anton', Impact, sans-serif; font-size: 13mm; line-height: .85; color: #111;
  }
  .pill {
    background: #FFD800; color: #111; padding: 1.8mm 3.2mm; border-radius: 999px;
    font-size: 2.1mm; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; white-space: nowrap;
  }
  .qr-shell {
    margin: 3.5mm auto 0; width: 62mm; background: #fff; border-radius: 5mm; padding: 3.5mm;
    border: 1px solid rgba(17,17,17,.12);
  }
  .qr { width: 55mm; height: 55mm; margin: 0 auto; display: flex; align-items: center; justify-content: center; }
  .qr svg, .qr img { width: 100% !important; height: 100% !important; display: block; }
  .scan {
    margin: 3mm auto 0; width: fit-content; background: #111; color: #FFF8E7;
    padding: 2.2mm 6mm; border-radius: 999px; font-family: 'Anton', Impact, sans-serif;
    font-size: 4.2mm; letter-spacing: .05em; text-transform: uppercase;
  }
  .steps {
    margin-top: 3mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.8mm;
  }
  .step {
    background: #FFF3CF; border: 1px solid rgba(17,17,17,.08); border-radius: 3.5mm;
    padding: 2mm 1.5mm; text-align: center;
  }
  .step .n {
    display: inline-grid; place-items: center; width: 4.8mm; height: 4.8mm; border-radius: 50%;
    background: #C8001A; color: #FFF8E7; font-size: 2.1mm; font-weight: 800;
  }
  .step p {
    margin: 1.2mm 0 0; font-size: 2mm; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; line-height: 1.2;
  }
  .bottom {
    margin-top: auto; padding: 4mm 10mm 7mm;
    display: flex; align-items: flex-end; justify-content: space-between; gap: 5mm;
  }
  .info { font-size: 2.5mm; line-height: 1.45; color: #333; max-width: 76mm; }
  .info strong {
    display: inline-block; margin-bottom: 1.2mm; background: #C8001A; color: #FFF8E7;
    padding: 1mm 2.5mm; border-radius: 999px; font-size: 2mm; letter-spacing: .1em; text-transform: uppercase;
  }
  .made {
    text-align: right; font-size: 2.3mm; font-weight: 700; color: #555; line-height: 1.4;
    flex-shrink: 0;
  }
  .made .heart { color: #C8001A; font-size: 2.6mm; }
  .badge {
    position: absolute; right: 7mm; top: -8mm; width: 18mm; height: 18mm; border-radius: 50%;
    background: #FFD800; color: #111; border: 1mm solid #111; display: grid; place-items: center;
    font-family: 'Anton', Impact, sans-serif; font-size: 3mm; line-height: .95; text-align: center; transform: rotate(12deg);
    z-index: 2;
  }
</style>
</head>
<body>
  <main class="poster">
    <section class="top">
      <div class="ring a"></div>
      <div class="ring b"></div>
      <div class="dots">${Array.from({ length: 15 }).map(() => '<span></span>').join('')}</div>
      <div class="kicker"><i></i> DIGITAL MENU</div>
      <h1 class="brand">${safeShop}</h1>
      <div class="tagline">${safeTagline}</div>
      <div class="headline">Scan. <span>Order.</span> Enjoy.</div>
      <p class="sub">Phone nikalo, QR scan karo, aur bina wait kiye order karo.</p>
      <div class="wave"></div>
    </section>

    <div class="card-wrap">
      <div class="badge">FAST<br/>ORDER</div>
      <section class="card">
        <div class="table-row">
          <div>
            <div class="table-label">Table Number</div>
            <div class="table-no">${safeTable}</div>
          </div>
          <div class="pill">No App Needed</div>
        </div>
        <div class="qr-shell">
          <div class="qr">${qrSvg || ''}</div>
        </div>
        <div class="scan">SCAN TO ORDER</div>
        <div class="steps">
          <div class="step"><span class="n">1</span><p>Scan QR</p></div>
          <div class="step"><span class="n">2</span><p>Pick Dishes</p></div>
          <div class="step"><span class="n">3</span><p>Place Order</p></div>
        </div>
      </section>
    </div>

    <div class="bottom">
      <div class="info">
        <strong>Visit / Call</strong><br/>
        ${safeAddress}${safePhone ? `<br/>${safePhone}` : ''}
      </div>
      <div class="made">
        Fresh food, fast service<br/>
        Made with <span class="heart">❤</span> by Prince
      </div>
    </div>
  </main>
</body>
</html>`;
}

export function formatReceiptMoney(value) {
  return formatCurrency(value).replace('₹', 'Rs. ');
}
