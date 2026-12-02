import { useCallback, useEffect, useState } from 'react';
import DB from '../data/db';

export function useHeldBills() {
  const [held, setHeld] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let unsubscribe = null;
    try {
      unsubscribe = DB.subscribe('held', (nextHeld) => {
        if (!active) return;
        setHeld(Array.isArray(nextHeld) ? nextHeld : []);
        setLoading(false);
      });
    } catch {
      setLoading(false);
    }
    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const saveHeldBills = useCallback(async (bills) => {
    const saved = await DB.saveHeldBills(bills);
    setHeld(Array.isArray(saved) ? saved : []);
    return saved;
  }, []);

  return { held, loading, saveHeldBills };
}

export default useHeldBills;
