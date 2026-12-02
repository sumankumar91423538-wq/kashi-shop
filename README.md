# KASHI · Shop & Restaurant Ordering + POS

A loud, fast digital ordering app and counter POS for snack shops, sweet shops, cafés and
restaurants. Customers scan a table QR, place an order and track it live. The owner gets a
live kitchen board, counter billing, menu/stock control, sales, QR posters and settings. Waiters
get a separate floor board with big table numbers and order alerts.

Built with **React 18 + Vite**, JavaScript, Tailwind CSS, Framer Motion, HashRouter, Zustand and
Supabase. No Next.js, no Firebase.

---

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production bundle in dist/
npm run preview   # serve the production build
```

Open the customer app at `http://localhost:5173/`.  
Owner dashboard: `http://localhost:5173/#/admin`  
Waiter screen: `http://localhost:5173/#/waiter`

**Default owner PIN:** `1234`  
**Default waiter PIN:** `1111`  
Change both in **Admin → Settings**.

On first run the app seeds a demo menu. `Pav Bhaji` and `Rasgulla` start out of stock so you can
demo instant stock sync.

---

## What is included

### Customer app (`#/`)
- Splash screen, poster-style hero and full-screen menu overlay.
- Home carousels, category chips, live search and Explore.
- Favourites saved per browser.
- Cart drawer with quantity controls, live price/stock checks and out-of-stock warnings.
- Checkout with name/phone validation, dine-in/takeaway, table note, tip and payment mode.
- **Order success feedback**: confirmation chime + vibration on place order (device gesture).
- Live order tracking that updates through Supabase Realtime (or cross-tab storage events in
  local mode).
- Order-placed confirmation sheet with token and shareable tracking link.
- Table QR links (`#/?table=7`) pre-fill the table number/note and switch to dine-in.

### Owner dashboard (`#/admin`)
- Four-digit PIN gate, remembered for the browser tab only.
- **Live Orders** — pending/preparing/ready/completed board, one-tap status changes, new-order
  chime, vibration, browser notification, repeat alerts, print KOT/bill, cancel, and table badge.
- **Counter Billing** — tap-to-build bills, table number, quantity edits, discount, tax, payment
  mode, hold/resume bills, print bill and save paid counter orders.
- **Menu Manager** — add/edit/delete dishes, price, category, image, veg flag and stock. Stock and
  price changes hit the customer menu instantly.
- **Sales** — today’s revenue, order count, average bill, payment split, top sellers, 7-day chart
  and CSV export.
- **QR Code** — single table or range of tables, download PNG or print a branded poster.
- **Settings** — shop identity, tax, 58/80 mm receipt width, UPI ID, owner PIN, waiter PIN, sound,
  repeat alerts, browser notification permission, install-app card, backend status, receipt preview,
  and guarded clear-today / full-reset actions.

### Waiter screen (`#/waiter`)
- Separate **waiter PIN** (default `1111`) — no access to sales/settings.
- Live floor board showing only active orders: **New / In kitchen / Ready to serve**.
- Big table number badge on every order card.
- New-order alerts: chime, vibration, browser notification, repeating reminder while pending.
- One-tap actions: **Start preparing → Mark ready → Mark served**.
- Print KOT from the waiter card for pending/preparing orders.

### Printing
KOT and customer bills are generated as standalone HTML in a hidden global `PrintView`, then sent
to the browser print dialog. Receipt width, UPI QR, GST and shop details come from Settings. Bills
and KOT include the table number when present.

---

## PWA / install on phone & PC

KASHI includes a web manifest, icons and a service worker.

- **Android / Chrome / Edge:** open the app → browser menu → **Install app** / **Add to Home
  screen**. Admin → Settings also shows an Install card when the browser fires
  `beforeinstallprompt`.
- **iPhone / iPad:** open in Safari → Share → **Add to Home Screen**. iOS web push is limited;
  install is required for the best app-like experience.
- **Desktop Chrome / Edge:** use the install icon in the address bar or browser menu.

> The service worker is registered in **production builds** (`npm run build` / deployed). During
> `npm run dev` it is not registered to avoid fighting Vite HMR.

---

## Notifications (important)

| Type | Works when | What you get |
|---|---:|---|
| In-app staff alerts | Admin/Waiter screen is open | Chime, vibration, toast, repeat every 20s until accepted |
| Browser notifications | Permission granted, tab may be backgrounded | Desktop/mobile notification via Notification API / service worker |
| True closed-app push | **Not automatic** | Needs Web Push: VAPID keys, push subscription storage, and a sender (Supabase Edge Function / server) triggered on new order insert |

Current build does **strong in-app + browser notifications** while the staff screen is open or
backgrounded with permission. For notifications when the app is fully closed on staff phones, add
Web Push:

1. Generate VAPID keys.
2. Store each staff device’s Push subscription in Supabase.
3. Create a Supabase Edge Function / DB webhook that sends Web Push on `orders` INSERT.
4. Keep the existing service worker `push` handler (already present in `public/sw.js`).

---

## Supabase setup (cloud mode)

The app ships with a **local-first fallback**: without cloud tables every order, menu edit and
setting is stored in this browser and synced across tabs. To turn on multi-device realtime:

1. Open your project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor → New query**.
3. Paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
4. Make sure `.env` contains:

   ```env
   VITE_SUPABASE_URL=https://waqfberyoyaylqicyzim.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_yRihDQJb1mzZ2GILY7-ZHQ_Zs4SI-8y
   ```

5. Restart `npm run dev` (or redeploy) and open Admin → Settings → Data source.

The badge should read **Supabase cloud**. It reads **Local demo** until the schema is applied or if
the network/table check fails; the app keeps working either way.

> **Tables are not created by the app itself**. The publishable key can read/write rows only after
> you run `supabase/schema.sql` in Supabase SQL Editor. This is a one-time setup.

### Schema upgrade note
If you already ran an older schema, run the latest `supabase/schema.sql` again. It includes:

```sql
alter table public.orders add column if not exists table_number text not null default '';
```

### Cloud vs local

| | Local demo | Supabase cloud |
|---|---|---|
| Storage | `localStorage`, per browser | Postgres tables |
| Realtime | `storage` events + `BroadcastChannel` | Supabase Realtime |
| Multi-device | No | Yes |
| Setup | none | run `supabase/schema.sql` |

The gateway in `src/data/db.js` chooses an adapter once at startup. All UI code talks only to that
gateway.

> The schema intentionally uses open demo RLS policies so a no-login QR flow can create orders.
> Before production, add Supabase Auth and owner-only write policies, and remove open
> delete/`chompo_clear_orders` helpers. The publishable key is safe in a browser bundle; the
> **secret** service-role key must never be used in this app.

---

## Demo script

1. On the storefront add items and place an order with a valid Indian mobile number (e.g.
   `9876543210`). You should hear a confirmation chime and feel vibration (supported devices).
2. Note the token on the confirmation sheet.
3. Open **Owner demo** → PIN `1234`. The new ticket appears under **Live Orders** with chime,
   vibration/notification (if permitted), and a table badge when table is present.
4. Open **Waiter screen** (`#/waiter`) → PIN `1111`. The same live order appears with big table
   number; waiter can mark it preparing/ready/served.
5. Move order **Preparing → Ready**. Customer tracking page updates live.
6. Print **KOT** and **bill** from order card; table number is included.
7. In **Menu Manager**, flip stock off for a dish. Customer tab reflects it instantly.
8. Try **Counter Billing** with a table number, then check **Sales** and export CSV.
9. In **QR Code**, print a table poster. Scanning it opens menu with table pre-filled (needs hosted
   URL, not `file://`).
10. In **Settings**, enable browser alerts and install KASHI on phone/PC.

---

## Project structure

```
public/
  manifest.webmanifest   PWA manifest
  sw.js                  Service worker (shell cache + notification click/push handler)
  icons/                 Generated PWA icons
scripts/
  generate-icons.ps1     Regenerates PWA icons
src/
  components/
    admin/       Login, order cards, modals, print view, settings widgets
    customer/    Phone frame, hero, menu overlay, cart, checkout, tracking
    ui/          Buttons, sheets, modals, skeletons, steppers, search
  config/        Constants, copy/strings, theme tokens
  context/       Shared admin data provider + context
  data/          db gateway, local adapter, Supabase adapter, seed menu
  hooks/         Menu, orders, tracker, settings, sound, staff alerts, PWA install, held bills
  layouts/       Customer phone shell, admin shell
  pages/         Customer pages, admin pages, waiter app, AdminApp gate
  store/         Zustand cart, favourites and UI stores
  utils/         Alerts, formatting, validation, analytics, CSV, printing
  App.jsx        HashRouter routes + global print/toast hosts
  main.jsx       React entry + SW registration
  pwa.js         Install prompt capture + SW registration
supabase/
  schema.sql     Tables, RLS demo policies, token RPC, realtime publication
```

### Data notes
- Tokens are allocated atomically: `next_order_token()` in Supabase, Web Locks + counter in local
  mode. Format is `ORD-101`, `ORD-102`, …
- Order statuses: `pending`, `preparing`, `ready`, `completed`, `cancelled`.
- Orders include `tableNumber` and `tableNote`; UI derives table from either.
- Sound must be unlocked by a user gesture (browser autoplay rule). Admin/Waiter show enable-sound
  controls when blocked.
- Admin and Waiter are lazy-loaded; table customers never download POS code.

---

## Deployment

This is a static Vite build and works on Netlify, Vercel, Cloudflare Pages or GitHub Pages.

- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in host environment variables.
- `base: './'` is set, so project-site subpaths work.
- Because routing uses `HashRouter`, no rewrite/redirect rules are required. Pages live under
  `/#/…` and table links look like `https://your-site/#/?table=7`.
- Serve over **HTTPS** for service worker, install prompt, and notifications.

---

## Troubleshooting

- **Owner dashboard says “Local demo” even with credentials** — run `supabase/schema.sql` in SQL
  Editor, then use “Check again” in Settings. Check browser console for blocked requests.
- **No chime on new orders** — click/tap once in dashboard/waiter screen, or use Enable sound.
  Browser autoplay requires a user gesture.
- **No browser notification** — allow notifications in browser site settings. iOS has limitations;
  install to Home Screen and test on supported iOS/browser versions.
- **No notification when app fully closed** — expected without Web Push server. Current build alerts
  while staff screen is open/backgrounded with permission.
- **QR does not open on a phone** — QR pointing at `localhost` or `file://` only works on that
  machine. Host the build and set the public base URL in QR Code.
- **Install button not shown** — browser may not fire `beforeinstallprompt` (already installed,
  unsupported context, or iOS). Use browser menu / Add to Home Screen.
- **Reset the demo** — Admin → Settings → Reset all data. Restores seed menu, clears orders and
  sets owner PIN back to `1234` (waiter PIN resets to default via seed settings).

---

Made for fast counters, loud tokens, clear table numbers, and very hungry people.
