import { useCallback, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import AdminLogin from '../components/admin/AdminLogin';
import AdminShell from '../layouts/AdminShell';
import AdminDataProvider from '../context/AdminDataProvider';
import { useAdminData } from '../context/AdminDataContext';
import LiveOrders from './admin/LiveOrders';
import CounterBilling from './admin/CounterBilling';
import MenuManager from './admin/MenuManager';
import Sales from './admin/Sales';
import QrCode from './admin/QrCode';
import AdminSettings from './admin/AdminSettings';
import DoodlePattern from '../components/ui/DoodlePattern';
import { PIN_SESSION_KEY } from '../config/constants';
import { STRINGS } from '../config/strings';

function readUnlocked() {
  try {
    return window.sessionStorage.getItem(PIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * The owner dashboard lives at #/admin.
 *
 * A four-digit PIN gates the whole area for this browser tab only (session
 * storage), and one shared data provider feeds every tab so the realtime
 * subscription count stays small. The dashboard is code-split by App.jsx.
 */
export default function AdminApp() {
  return (
    <AdminDataProvider>
      <AdminGate />
    </AdminDataProvider>
  );
}

function AdminGate() {
  const navigate = useNavigate();
  const { settings, settingsLoading } = useAdminData();
  const [unlocked, setUnlocked] = useState(readUnlocked);

  const lock = useCallback(() => {
    try {
      window.sessionStorage.removeItem(PIN_SESSION_KEY);
    } catch {
      // The parent state still locks this tab.
    }
    setUnlocked(false);
    navigate('/admin', { replace: true });
  }, [navigate]);

  if (settingsLoading) {
    return (
      <div className="on-red relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-brand-red text-brand-cream">
        <DoodlePattern className="text-white opacity-[0.12]" />
        <div className="relative z-10 flex flex-col items-center">
          <p className="font-display text-[10px] uppercase tracking-[0.3em] text-brand-cream/60">
            {STRINGS.admin.loginKicker}
          </p>
          <p className="font-display mt-3 text-[clamp(54px,12vw,96px)] leading-[0.82]">
            {STRINGS.common.loading}
          </p>
          <span
            className="mt-6 h-8 w-8 animate-spin rounded-full border-2 border-brand-cream/25 border-t-brand-cream"
            aria-hidden="true"
          />
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return <AdminLogin settings={settings} onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <Routes>
      <Route element={<AdminShell onLock={lock} />}>
        <Route index element={<Navigate to="/admin/orders" replace />} />
        <Route path="orders" element={<LiveOrders />} />
        <Route path="billing" element={<CounterBilling />} />
        <Route path="menu" element={<MenuManager />} />
        <Route path="sales" element={<Sales />} />
        <Route path="qr" element={<QrCode />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="*" element={<Navigate to="/admin/orders" replace />} />
      </Route>
    </Routes>
  );
}
