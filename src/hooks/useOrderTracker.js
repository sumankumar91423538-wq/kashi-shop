import { useMemo } from 'react';
import useOrders from './useOrders';

/** Tracks one order by token (or UUID) and keeps it live through the data layer. */
export function useOrderTracker(token) {
  const { orders, loading, error } = useOrders();
  const normalized = String(token || '')
    .trim()
    .replace(/^#/, '')
    .toLowerCase();

  const order = useMemo(() => {
    if (!normalized) return null;
    return (
      orders.find((entry) => String(entry.token || '').toLowerCase() === normalized) ||
      orders.find((entry) => String(entry.id || '').toLowerCase() === normalized) ||
      null
    );
  }, [orders, normalized]);

  return { order, orders, loading, error };
}

export default useOrderTracker;
