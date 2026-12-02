import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import PhoneFrame from '../components/customer/PhoneFrame';
import SplashScreen from '../components/customer/SplashScreen';
import MenuOverlay from '../components/customer/MenuOverlay';
import CartDrawer from '../components/customer/CartDrawer';
import CartBar from '../components/customer/CartBar';
import { useSettings } from '../hooks/useSettings';
import { useUIStore } from '../store/useUIStore';
import { useCartStore } from '../store/useCartStore';
import { SPLASH_SESSION_KEY } from '../config/constants';

const HIDE_CART_ON = ['/checkout', '/track'];

export default function CustomerLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef(null);
  const { settings } = useSettings();
  const menuOpen = useUIStore((state) => state.menuOpen);
  const setMenuOpen = useUIStore((state) => state.setMenuOpen);
  const cartOpen = useUIStore((state) => state.cartOpen);
  const setCartOpen = useUIStore((state) => state.setCartOpen);
  const setScannedTable = useUIStore((state) => state.setScannedTable);

  const [showSplash, setShowSplash] = useState(() => {
    try {
      return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const dismissSplash = () => {
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Splash simply won't be remembered in private mode.
    }
    setShowSplash(false);
  };

  useEffect(() => {
    if (!showSplash) return undefined;
    const timer = window.setTimeout(dismissSplash, 2600);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [location.pathname]);

  useEffect(() => {
    const table = new URLSearchParams(location.search).get('table');
    if (!table || !/^\d{1,2}$/.test(table)) return;
    const numeric = Math.max(1, Math.min(99, Number(table)));
    setScannedTable(String(numeric));
    const state = useCartStore.getState();
    const existingNote = String(state.customer.tableNote || '').trim();
    const next = { tableNumber: String(numeric) };
    if (!existingNote || /^table\s+\d+$/i.test(existingNote)) {
      next.tableNote = `Table ${numeric}`;
      next.orderType = 'dine-in';
    }
    state.setCustomer(next);
  }, [location.search, setScannedTable]);

  const hideCart = HIDE_CART_ON.some((prefix) => location.pathname.startsWith(prefix));

  return (
    <PhoneFrame>
      <div className="relative h-full">
        <div ref={scrollRef} className="phone-scroll">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={reduceMotion ? undefined : { opacity: 0, y: 10 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              className="min-h-full"
            >
              <Outlet />
              <footer className="px-5 pb-24 pt-2 text-center">
                <p className="text-[10px] font-medium tracking-wide text-brand-muted/70">
                  Made with <span className="text-brand-red" aria-hidden="true">❤</span> by Prince
                </p>
              </footer>
            </motion.div>
          </AnimatePresence>
        </div>

        {!hideCart ? <CartBar onOpen={() => setCartOpen(true)} /> : null}

        <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          onCheckout={() => navigate('/checkout')}
        />

        <AnimatePresence>{showSplash ? <SplashScreen shopName={settings.shopName} tagline={settings.tagline} onSkip={dismissSplash} /> : null}</AnimatePresence>
      </div>
    </PhoneFrame>
  );
}
