import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import CustomerLayout from './layouts/CustomerLayout';
import CustomerHome from './pages/CustomerHome';
import Explore from './pages/Explore';
import Favorites from './pages/Favorites';
import Checkout from './pages/Checkout';
import Tracking from './pages/Tracking';
import NotFound from './pages/NotFound';
import PrintView from './components/admin/PrintView';

// The owner dashboard is a separate audience and a separate chunk. A table
// scanning a QR code should never download the POS screens.
const AdminApp = lazy(() => import('./pages/AdminApp'));
const WaiterApp = lazy(() => import('./pages/WaiterApp'));

function AdminFallback() {
  return (
    <div className="on-red flex min-h-[100dvh] flex-col items-center justify-center bg-brand-red text-brand-cream">
      <p className="font-display text-[10px] uppercase tracking-[0.3em] text-brand-cream/60">
        Counter OS
      </p>
      <p className="font-display mt-3 text-[clamp(54px,12vw,96px)] leading-[0.82]">LOADING</p>
      <span
        className="mt-6 h-8 w-8 animate-spin rounded-full border-2 border-brand-cream/25 border-t-brand-cream"
        aria-hidden="true"
      />
    </div>
  );
}

function WaiterFallback() {
  return (
    <div className="on-red flex min-h-[100dvh] flex-col items-center justify-center bg-brand-red text-brand-cream">
      <p className="font-display text-[10px] uppercase tracking-[0.3em] text-brand-cream/60">
        Floor service
      </p>
      <p className="font-display mt-3 text-[clamp(54px,12vw,96px)] leading-[0.82]">KASHI</p>
      <span
        className="mt-6 h-8 w-8 animate-spin rounded-full border-2 border-brand-cream/25 border-t-brand-cream"
        aria-hidden="true"
      />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<CustomerHome />} />
          <Route path="explore" element={<Explore />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="track/:token" element={<Tracking />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route
          path="/waiter"
          element={
            <Suspense fallback={<WaiterFallback />}>
              <WaiterApp />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Mounted once, outside the router, so window.print events always land. */}
      <PrintView />

      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 2800,
          style: {
            background: '#111111',
            color: '#FFF8E7',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: 600,
            padding: '10px 16px',
            boxShadow: '0 18px 44px -22px rgba(0, 0, 0, 0.7)',
          },
          success: {
            iconTheme: { primary: '#059669', secondary: '#FFF8E7' },
          },
          error: {
            iconTheme: { primary: '#C8001A', secondary: '#FFF8E7' },
          },
        }}
      />
    </HashRouter>
  );
}
