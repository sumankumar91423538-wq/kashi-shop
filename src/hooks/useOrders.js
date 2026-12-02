import { useEffect, useState } from 'react';
import DB from '../data/db';

export function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe = null;
    try {
      unsubscribe = DB.subscribe('orders', (nextOrders) => {
        if (!active) return;
        const sorted = Array.isArray(nextOrders)
          ? [...nextOrders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          : [];
        setOrders(sorted);
        setLoading(false);
        setError('');
      });
    } catch {
      if (active) {
        setLoading(false);
        setError('Could not load orders.');
      }
    }
    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return { orders, loading, error };
}

export default useOrders;
