import { isTodayIST, istDateKey, lastSevenDaysIST } from './format';

export function isTodayOrder(order) {
  return isTodayIST(order?.createdAt);
}

export function isCountedSale(order) {
  return Boolean(order) && order.status !== 'cancelled';
}

export function isCollectedSale(order) {
  return Boolean(order) && order.status !== 'cancelled' && (order.paymentStatus === 'paid' || order.status === 'completed');
}

export function summariseToday(orders = []) {
  const todayOrders = orders.filter((order) => isTodayOrder(order));
  const counted = todayOrders.filter(isCountedSale);
  const collected = todayOrders.filter(isCollectedSale);
  const revenue = collected.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const cancelled = todayOrders.filter((order) => order.status === 'cancelled').length;
  const paidCount = collected.length;
  return {
    orders: counted.length,
    revenue,
    average: paidCount ? Math.round(revenue / paidCount) : 0,
    cancelled,
    paidCount,
    pending: todayOrders.filter((order) => ['pending', 'preparing', 'ready'].includes(order.status)).length,
  };
}

export function dailySeries(orders = [], days = 7) {
  const buckets = lastSevenDaysIST().slice(-days).map((day) => ({
    ...day,
    orders: 0,
    revenue: 0,
  }));
  const lookup = new Map(buckets.map((bucket) => [bucket.key, bucket]));
  orders.forEach((order) => {
    if (!isCountedSale(order)) return;
    const bucket = lookup.get(istDateKey(order.createdAt));
    if (!bucket) return;
    bucket.orders += 1;
    if (isCollectedSale(order)) bucket.revenue += Number(order.total || 0);
  });
  return buckets;
}

export function topSellingToday(orders = [], limit = 5) {
  const counts = new Map();
  orders
    .filter((order) => isTodayOrder(order) && isCountedSale(order))
    .forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = item.name || 'Dish';
        const previous = counts.get(key) || { name: key, qty: 0, revenue: 0 };
        previous.qty += Number(item.qty || 0);
        previous.revenue += Number(item.price || 0) * Number(item.qty || 0);
        counts.set(key, previous);
      });
    });
  return [...counts.values()]
    .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
    .slice(0, limit);
}

export function paymentSplitToday(orders = []) {
  const counts = new Map();
  orders.filter((order) => isTodayOrder(order) && isCollectedSale(order)).forEach((order) => {
    const key = order.paymentMode || 'Cash';
    counts.set(key, (counts.get(key) || 0) + Number(order.total || 0));
  });
  return [...counts.entries()]
    .map(([label, amount]) => ({ label, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function boardCounts(orders = []) {
  return {
    pending: orders.filter((order) => order.status === 'pending').length,
    preparing: orders.filter((order) => order.status === 'preparing').length,
    ready: orders.filter((order) => order.status === 'ready').length,
    completed: orders.filter((order) => order.status === 'completed' && isTodayOrder(order)).length,
  };
}
