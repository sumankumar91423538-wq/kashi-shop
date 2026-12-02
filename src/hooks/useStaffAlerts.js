import { useCallback, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { STRINGS } from '../config/strings';
import {
  appUrl,
  notificationPermission,
  showBrowserNotification,
  vibrate,
} from '../utils/alerts';

const REPEAT_MS = 20000;

export function orderTableLabel(order = {}) {
  const direct = String(order.tableNumber || '').replace(/\D/g, '');
  if (direct) return `Table ${direct}`;
  const match = String(order.tableNote || '').match(/table\s*(\d{1,3})/i);
  return match ? `Table ${match[1]}` : '';
}

function orderSummary(order) {
  const table = orderTableLabel(order);
  return `${order.token || 'Order'}${table ? ` · ${table}` : ''}`;
}

/**
 * One alert loop for both the owner dashboard and the waiter screen.
 *
 * - First render only seeds the seen list, so old tickets never scream.
 * - A newly arrived pending ticket chimes, vibrates, shows a toast and sends a
 *   browser notification (when the device has granted permission).
 * - While any ticket is still pending and `repeatAlerts` is on, the chime,
 *   vibration and notification repeat every 20 seconds until it is accepted.
 */
export default function useStaffAlerts({
  orders = [],
  loading = false,
  settings = {},
  playNotification,
  notifyPath = '#/admin/orders',
  active = true,
}) {
  const seenRef = useRef(null);
  const ordersRef = useRef(orders);
  const settingsRef = useRef(settings);
  const lastChimeRef = useRef(0);
  const permissionRef = useRef(notificationPermission());

  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  useEffect(() => {
    settingsRef.current = settings;
    permissionRef.current = notificationPermission();
  }, [settings]);

  const fireAlert = useCallback(
    (pendingOrders, { repeat = false } = {}) => {
      if (!pendingOrders.length) return;
      const current = settingsRef.current || {};
      const shop = current.shopName || 'KASHI';

      if (current.soundOn && typeof playNotification === 'function') {
        playNotification();
      }

      vibrate(repeat ? [500, 140, 500, 140, 900] : [250, 90, 250, 90, 500]);
      lastChimeRef.current = Date.now();

      if (permissionRef.current !== 'granted') return;
      const first = pendingOrders[0];
      const title = repeat
        ? `${shop} · ${pendingOrders.length} order${pendingOrders.length === 1 ? '' : 's'} waiting`
        : `${shop} · New order ${first.token || ''}`.trim();
      const body = pendingOrders
        .slice(0, 3)
        .map((order) => orderSummary(order))
        .join(' · ');

      showBrowserNotification(title, {
        body: body || 'A new table order is waiting.',
        tag: repeat ? 'kashi-pending-reminder' : `kashi-order-${first.id || first.token || Date.now()}`,
        renotify: true,
        data: { url: appUrl(notifyPath) },
      });
    },
    [notifyPath, playNotification],
  );

  useEffect(() => {
    if (loading || !active) return;
    const ids = orders.map((order) => order.id).filter(Boolean);

    if (!seenRef.current) {
      seenRef.current = new Set(ids);
      return;
    }

    const fresh = orders.filter((order) => order.id && !seenRef.current.has(order.id));
    ids.forEach((id) => seenRef.current.add(id));
    const newPending = fresh.filter((order) => order.status === 'pending');
    if (!newPending.length) return;

    fireAlert(newPending, { repeat: false });

    newPending.slice(0, 3).forEach((order) => {
      const table = orderTableLabel(order);
      toast.success(
        `${STRINGS.admin.newOrderToast} ${order.token || ''}${table ? ` · ${table}` : ''}`,
        { icon: '🔔', duration: 6000, id: `kashi-new-${order.id}` },
      );
    });
  }, [active, fireAlert, loading, orders]);

  useEffect(() => {
    if (!active || settings?.repeatAlerts === false) return undefined;

    const timer = window.setInterval(() => {
      const pending = (ordersRef.current || []).filter((order) => order.status === 'pending');
      if (!pending.length) return;
      if (settingsRef.current?.repeatAlerts === false) return;
      if (Date.now() - lastChimeRef.current < REPEAT_MS - 1000) return;
      fireAlert(pending, { repeat: true });
    }, REPEAT_MS);

    return () => window.clearInterval(timer);
  }, [active, fireAlert, settings?.repeatAlerts]);
}
