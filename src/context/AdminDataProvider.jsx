import { useMemo } from 'react';
import { AdminDataContext } from './AdminDataContext';
import useMenu from '../hooks/useMenu';
import useOrders from '../hooks/useOrders';
import useSettings from '../hooks/useSettings';

/**
 * One data subscription for the whole owner dashboard.
 *
 * The customer app can mount several independent hooks, but the admin board
 * reads the same collections from many screens. Sharing one live snapshot
 * keeps the realtime channels (and the local storage listeners) predictable.
 */
export default function AdminDataProvider({ children }) {
  const { menu, loading: menuLoading, error: menuError } = useMenu();
  const { orders, loading: ordersLoading, error: ordersError } = useOrders();
  const {
    settings,
    loading: settingsLoading,
    error: settingsError,
    saveSettings,
  } = useSettings();

  const value = useMemo(
    () => ({
      menu,
      menuLoading,
      menuError,
      orders,
      ordersLoading,
      ordersError,
      settings,
      settingsLoading,
      settingsError,
      saveSettings,
    }),
    [
      menu,
      menuLoading,
      menuError,
      orders,
      ordersLoading,
      ordersError,
      settings,
      settingsLoading,
      settingsError,
      saveSettings,
    ],
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}
