import { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowUpRight,
  ClipboardList,
  Lock,
  QrCode,
  ReceiptText,
  Settings,
  Store,
  TrendingUp,
  Users,
  UtensilsCrossed,
  Volume2,
  VolumeX,
} from 'lucide-react';
import DoodlePattern from '../components/ui/DoodlePattern';
import useSound from '../hooks/useSound';
import useStaffAlerts from '../hooks/useStaffAlerts';
import { useAdminData } from '../context/AdminDataContext';
import { ADMIN_TABS, PIN_SESSION_KEY } from '../config/constants';
import { STRINGS } from '../config/strings';
import { boardCounts, summariseToday } from '../utils/analytics';
import { formatCurrency, formatDateIST } from '../utils/format';

const ICONS = {
  orders: ClipboardList,
  billing: ReceiptText,
  menu: UtensilsCrossed,
  sales: TrendingUp,
  qr: QrCode,
  settings: Settings,
};

export default function AdminShell({ onLock }) {
  const navigate = useNavigate();
  const { orders, ordersLoading, menu, settings, saveSettings } = useAdminData();
  const { playNotification, unlockAudio, testSound, blocked } = useSound({
    enabled: Boolean(settings.soundOn),
  });

  useStaffAlerts({
    orders,
    loading: ordersLoading,
    settings,
    playNotification,
    notifyPath: '#/admin/orders',
  });

  const counts = boardCounts(orders);
  const today = summariseToday(orders);
  const outOfStock = menu.filter((item) => !item.available).length;

  useEffect(() => {
    const unlock = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [unlockAudio]);

  const toggleSound = async () => {
    if (settings.soundOn) {
      await saveSettings({ soundOn: false });
      toast(STRINGS.admin.soundOff);
      return;
    }
    await saveSettings({ soundOn: true });
    const ready = await testSound();
    if (ready) toast.success(STRINGS.admin.soundOn);
    else toast.error(STRINGS.admin.soundBlockedToast);
  };

  const enableSound = async () => {
    const ready = await testSound();
    if (ready) toast.success(STRINGS.admin.soundOn);
    else toast.error(STRINGS.admin.soundBlockedToast);
  };

  const lock = () => {
    try {
      window.sessionStorage.removeItem(PIN_SESSION_KEY);
    } catch {
      // The parent will lock this session either way.
    }
    onLock?.();
  };

  const navItems = ADMIN_TABS.map((tab) => ({
    ...tab,
    icon: ICONS[tab.id] || ClipboardList,
    badge:
      tab.id === 'orders'
        ? counts.pending + counts.preparing + counts.ready
        : tab.id === 'menu'
          ? outOfStock
          : 0,
  }));

  return (
    <div className="min-h-[100dvh] bg-[#EFE4D2] text-brand-black lg:grid lg:grid-cols-[258px_minmax(0,1fr)]">
      <aside className="relative hidden h-dvh flex-col overflow-hidden bg-brand-black text-brand-cream lg:sticky lg:top-0 lg:flex">
        <DoodlePattern className="text-white opacity-[0.055]" />
        <div className="relative z-10 flex h-full flex-col px-4 pb-4 pt-6">
          <button type="button" onClick={() => navigate('/')} className="px-2 text-left">
            <p className="font-display text-[9px] uppercase tracking-[0.27em] text-brand-cream/45">
              Counter OS
            </p>
            <div className="mt-1 flex items-end gap-2">
              <p className="font-display text-[40px] leading-none text-brand-cream">
                {settings.shopName}
              </p>
              <span className="mb-1 h-2.5 w-2.5 rounded-full bg-brand-red shadow-[0_0_0_4px_rgba(200,0,26,0.22)]" />
            </div>
            <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-brand-cream/40">
              Owner dashboard
            </p>
          </button>

          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.055] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.17em] text-brand-cream/55">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                {STRINGS.admin.signedIn}
              </span>
              <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-brand-cream/35">
                {formatDateIST(new Date(), { year: undefined, weekday: 'short' })}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div>
                <p className="font-display text-[24px] leading-none text-brand-cream">
                  {formatCurrency(today.revenue)}
                </p>
                <p className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.13em] text-brand-cream/35">
                  Today’s sales
                </p>
              </div>
              <div className="border-l border-white/10 pl-3">
                <p className="font-display text-[24px] leading-none text-brand-cream">
                  {today.orders}
                </p>
                <p className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.13em] text-brand-cream/35">
                  Orders today
                </p>
              </div>
            </div>
          </div>

          <nav className="mt-5 space-y-1" aria-label="Owner dashboard">
            {navItems.map(({ id, label, icon: Icon, badge }) => (
              <NavLink
                key={id}
                to={`/admin/${id}`}
                className={({ isActive }) =>
                  `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-[11px] font-bold uppercase tracking-[0.07em] transition-colors ${
                    isActive
                      ? 'bg-brand-cream text-brand-black'
                      : 'text-brand-cream/60 hover:bg-white/10 hover:text-brand-cream'
                  }`
                }
              >
                <Icon size={17} strokeWidth={2.1} aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {badge ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-red px-1.5 font-display text-[10px] text-white">
                    {badge}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto space-y-2 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={toggleSound}
              className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-cream/55 transition-colors hover:bg-white/10 hover:text-brand-cream"
            >
              {settings.soundOn ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
              <span className="flex-1 text-left">
                {settings.soundOn ? STRINGS.admin.soundOn : STRINGS.admin.soundOff}
              </span>
              <span
                className={`h-2 w-2 rounded-full ${settings.soundOn ? 'bg-emerald-400' : 'bg-brand-cream/25'}`}
              />
            </button>
            <button
              type="button"
              onClick={() => navigate('/waiter')}
              className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-cream/55 transition-colors hover:bg-white/10 hover:text-brand-cream"
            >
              <Users size={16} aria-hidden="true" />
              <span className="flex-1 text-left">{STRINGS.admin.waiterScreen}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-cream/55 transition-colors hover:bg-white/10 hover:text-brand-cream"
            >
              <Store size={16} aria-hidden="true" />
              <span className="flex-1 text-left">{STRINGS.admin.backToShop}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={lock}
              className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[10px] font-bold uppercase tracking-[0.08em] text-brand-cream/55 transition-colors hover:bg-white/10 hover:text-brand-cream"
            >
              <Lock size={16} aria-hidden="true" />
              <span className="flex-1 text-left">Lock counter</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-40 border-b border-black/10 bg-[#EFE4D2]/95 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 pb-2.5 pt-3">
            <button type="button" onClick={() => navigate('/')} className="text-left">
              <p className="font-display text-[8px] uppercase tracking-[0.22em] text-brand-red">
                Counter OS
              </p>
              <p className="font-display mt-0.5 text-[24px] leading-none">{settings.shopName}</p>
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate('/waiter')}
                className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white"
                aria-label={STRINGS.admin.waiterScreen}
                title={STRINGS.admin.waiterScreen}
              >
                <Users size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white"
                aria-label={settings.soundOn ? STRINGS.admin.soundOn : STRINGS.admin.soundOff}
              >
                {settings.soundOn ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white"
                aria-label={STRINGS.admin.backToShop}
              >
                <Store size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={lock}
                className="grid h-10 w-10 place-items-center rounded-full bg-brand-black text-brand-cream"
                aria-label="Lock counter"
              >
                <Lock size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <nav className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-2.5" aria-label="Owner dashboard">
            {navItems.map(({ id, short, icon: Icon, badge }) => (
              <NavLink
                key={id}
                to={`/admin/${id}`}
                className={({ isActive }) =>
                  `font-display inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[9px] uppercase tracking-[0.07em] transition-colors ${
                    isActive ? 'bg-brand-black text-brand-cream' : 'bg-white text-brand-black'
                  }`
                }
              >
                <Icon size={13} strokeWidth={2.2} aria-hidden="true" />
                {short}
                {badge ? (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-brand-red px-1 text-[8px] leading-none text-white">
                    {badge}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>
        </div>

        {settings.soundOn && blocked ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2.5 sm:px-6 lg:px-8">
            <p className="text-[10px] font-medium leading-snug text-amber-950">
              {STRINGS.admin.enableSoundHint}
            </p>
            <button
              type="button"
              onClick={enableSound}
              className="font-display min-h-9 rounded-full bg-brand-black px-4 text-[9px] uppercase tracking-[0.08em] text-brand-cream"
            >
              {STRINGS.admin.enableSound}
            </button>
          </div>
        ) : null}

        <main className="min-w-0 px-4 pb-14 pt-5 sm:px-6 lg:px-8 lg:pt-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
