import { useCallback, useEffect, useState } from 'react';
import DB from '../data/db';
import { DEFAULT_SETTINGS } from '../config/constants';

export function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe = null;
    try {
      unsubscribe = DB.subscribe('settings', (nextSettings) => {
        if (!active) return;
        setSettings({ ...DEFAULT_SETTINGS, ...(nextSettings || {}) });
        setLoading(false);
        setError('');
      });
    } catch {
      if (active) {
        setLoading(false);
        setError('Could not load settings.');
      }
    }
    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const save = useCallback(async (patch) => {
    const next = await DB.saveSettings(patch);
    setSettings((current) => ({ ...current, ...(next || patch || {}) }));
    return next;
  }, []);

  return { settings, loading, error, saveSettings: save };
}

export default useSettings;
