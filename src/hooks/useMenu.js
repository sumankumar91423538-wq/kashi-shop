import { useEffect, useState } from 'react';
import DB from '../data/db';

export function useMenu() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe = null;
    try {
      unsubscribe = DB.subscribe('menu', (nextMenu) => {
        if (!active) return;
        setMenu(Array.isArray(nextMenu) ? nextMenu : []);
        setLoading(false);
        setError('');
      });
    } catch {
      if (active) {
        setLoading(false);
        setError('Could not load the menu.');
      }
    }
    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return { menu, loading, error };
}

export default useMenu;
