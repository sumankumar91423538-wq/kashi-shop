import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  BellRing,
  CheckCheck,
  ChefHat,
  Clock3,
  Loader2,
  Lock,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import DoodlePattern from '../components/ui/DoodlePattern';
import useOrders from '../hooks/useOrders';
import useSettings from '../hooks/useSettings';
import useSound from '../hooks/useSound';
import useStaffAlerts from '../hooks/useStaffAlerts';
import DB from '../data/db';
import { DEFAULT_STAFF_PIN, STAFF_SESSION_KEY } from '../config/constants';
import { STRINGS } from '../config/strings';
import { formatCurrency, formatTimeIST, timeAgo } from '../utils/format';
import { printKOT } from '../utils/printBill';
import {
  notificationPermission,
  requestNotificationPermission,
  vibrate,
} from '../utils/alerts';

const LIVE_STATUSES = ['pending', 'preparing', 'ready'];

const STATUS_TONE = {
  pending: {
    strip: 'bg-amber-400',
    chip: 'bg-amber-100 text-amber-950',
    action: 'bg-brand-black text-brand-cream hover:bg-brand-red',
  },
  preparing: {
    strip: 'bg-orange-500',
    chip: 'bg-orange-100 text-orange-950',
    action: 'bg-brand-red text-brand-cream hover:bg-brand-redDark',
  },
  ready: {
    strip: 'bg-emerald-500',
    chip: 'bg-emerald-100 text-emerald-950',
    action: 'bg-emerald-700 text-white hover:bg-emerald-800',
  },
};

const FILTERS = [
  { id: 'all', label: STRINGS.waiter.all },
  { id: 'pending', label: STRINGS.waiter.pending },
  { id: 'preparing', label: STRINGS.waiter.preparing },
  { id: 'ready', label: STRINGS.waiter.ready },
];

function readStaffUnlocked() {
  try {
    return window.sessionStorage.getItem(STAFF_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function tableNumberFor(order = {}) {
  return String(
    order.tableNumber || String(order.tableNote || '').match(/table\s*(\d{1,3})/i)?.[1] || '',
  );
}

export default function WaiterApp() {
  const navigate = useNavigate();
  const { settings, loading } = useSettings();
  const [unlocked, setUnlocked] = useState(readStaffUnlocked);

  const lock = useCallback(() => {
    try {
      window.sessionStorage.removeItem(STAFF_SESSION_KEY);
    } catch {
      // The state below still locks this screen.
    }
    setUnlocked(false);
    navigate('/waiter', { replace: true });
  }, [navigate]);

  if (loading) {
    return (
      <div className="on-red relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-brand-red text-brand-cream">
        <DoodlePattern className="text-white opacity-[0.13]" />
        <div className="relative z-10 flex flex-col items-center">
          <p className="font-display text-[10px] uppercase tracking-[0.3em] text-brand-cream/60">
            {STRINGS.waiter.kicker}
          </p>
          <p className="font-display mt-3 text-[clamp(54px,12vw,96px)] leading-[0.82]">
            KASHI
          </p>
          <span className="mt-6 h-8 w-8 animate-spin rounded-full border-2 border-brand-cream/25 border-t-brand-cream" />
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <StaffLogin
        settings={settings}
        onUnlock={() => setUnlocked(true)}
        onBack={() => navigate('/')}
        onOwner={() => navigate('/admin')}
      />
    );
  }

  return <WaiterBoard settings={settings} onLock={lock} />;
}

function StaffLogin({ settings, onUnlock, onBack, onOwner }) {
  const [pin, setPin] = useState('');
  const expectedPin = String(settings?.staffPin || DEFAULT_STAFF_PIN);
  const isDefaultPin = expectedPin === DEFAULT_STAFF_PIN;

  const submit = () => {
    if (pin.length !== 4) {
      toast.error('Enter all four digits.');
      return;
    }
    if (pin !== expectedPin) {
      toast.error(STRINGS.waiter.wrongPin);
      setPin('');
      vibrate([80, 60, 80]);
      return;
    }
    try {
      window.sessionStorage.setItem(STAFF_SESSION_KEY, '1');
    } catch {
      // The current tab can still use the unlocked state.
    }
    onUnlock?.();
  };

  return (
    <div className="on-red relative min-h-[100dvh] overflow-hidden bg-brand-red text-brand-cream">
      <DoodlePattern className="text-white opacity-[0.13]" />
      <div className="absolute inset-0 bg-gradient-to-br from-brand-red via-brand-red to-brand-redDark" />
      <div className="relative z-10 mx-auto grid min-h-[100dvh] max-w-7xl items-center gap-8 px-5 py-8 lg:grid-cols-[1.1fr_.9fr] lg:px-12">
        <section className="hidden lg:block">
          <button
            type="button"
            onClick={onBack}
            className="font-display inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 text-[10px] uppercase tracking-[0.14em] text-brand-cream/85 transition-colors hover:bg-brand-cream hover:text-brand-red"
          >
            <ArrowLeft size={14} aria-hidden="true" /> {STRINGS.admin.backToShop}
          </button>
          <p className="font-display mt-12 inline-flex items-center gap-2 rounded-full bg-brand-black px-3.5 py-2 text-[9px] uppercase tracking-[0.2em]">
            <Users size={12} aria-hidden="true" /> {STRINGS.waiter.kicker}
          </p>
          <h1 className="font-display mt-5 text-[clamp(78px,11vw,148px)] leading-[0.76] tracking-[-0.03em]">
            {settings?.shopName || 'KASHI'}
            <br />
            <span className="text-brand-cream/25">FLOOR</span>
          </h1>
          <p className="mt-7 max-w-[390px] text-[12px] font-medium leading-relaxed text-brand-cream/70">
            {STRINGS.waiter.subtitle}
          </p>
          <div className="mt-8 grid max-w-md grid-cols-3 gap-2.5">
            {[
              ['01', 'Big table numbers'],
              ['02', 'Loud order alerts'],
              ['03', 'One-tap served'],
            ].map(([number, label]) => (
              <div key={number} className="rounded-2xl border border-white/15 bg-white/[0.07] p-3">
                <p className="font-display text-[20px] leading-none text-brand-cream/45">{number}</p>
                <p className="mt-2 text-[9px] font-bold uppercase leading-snug tracking-[0.09em] text-brand-cream/80">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-[390px] rounded-[32px] border border-white/15 bg-brand-cream p-5 text-brand-black shadow-frame sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-[9px] uppercase tracking-[0.22em] text-brand-red">
                {STRINGS.waiter.kicker}
              </p>
              <h2 className="font-display mt-1 text-[34px] leading-none">{STRINGS.waiter.pinTitle}</h2>
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-black text-brand-cream">
              <ShieldCheck size={18} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-[10.5px] font-medium leading-relaxed text-brand-muted">
            {STRINGS.waiter.pinText}
          </p>

          <label className="mt-5 block">
            <span className="field-label">{STRINGS.waiter.pinLabel}</span>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
              onKeyDown={(event) => {
                if (event.key === 'Enter') submit();
              }}
              placeholder="••••"
              aria-label={STRINGS.waiter.pinLabel}
              autoFocus
              className="font-display h-16 w-full rounded-2xl border-2 border-black/10 bg-white px-5 text-center text-[34px] tracking-[0.55em] text-brand-black outline-none transition-colors placeholder:text-black/20 focus:border-brand-red focus:ring-4 focus:ring-brand-red/10"
            />
          </label>

          <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Waiter PIN keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => setPin((current) => (current.length >= 4 ? current : `${current}${digit}`))}
                className="font-display h-12 rounded-xl border border-black/10 bg-white text-[20px] transition-colors hover:border-brand-black hover:bg-brand-black hover:text-brand-cream"
                aria-label={`Digit ${digit}`}
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPin('')}
              className="font-display h-12 rounded-xl border border-black/10 bg-white text-[11px] uppercase tracking-[0.06em] transition-colors hover:border-brand-red hover:text-brand-red"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setPin((current) => current.slice(0, -1))}
              className="font-display grid h-12 place-items-center rounded-xl border border-black/10 bg-white transition-colors hover:border-brand-black"
              aria-label="Backspace"
            >
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={submit}
              className="font-display grid h-12 place-items-center rounded-xl bg-brand-red text-brand-cream transition-colors hover:bg-brand-redDark"
              aria-label={STRINGS.waiter.enter}
            >
              <CheckCheck size={19} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={submit}
            className="font-display mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-black px-4 text-[11px] uppercase tracking-[0.07em] text-brand-cream transition-colors hover:bg-brand-red"
          >
            {STRINGS.waiter.enter}
          </button>

          {isDefaultPin ? (
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[8.5px] font-medium leading-relaxed text-amber-900">
              Demo waiter PIN: <strong>1111</strong>. The owner can change it in Settings.
            </p>
          ) : null}

          <div className="mt-4 flex items-center justify-between gap-3 text-[9px] font-bold uppercase tracking-[0.08em]">
            <button type="button" onClick={onBack} className="text-brand-muted hover:text-brand-red">
              {STRINGS.admin.backToShop}
            </button>
            <button type="button" onClick={onOwner} className="text-brand-muted hover:text-brand-red">
              Owner login
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function WaiterBoard({ settings, onLock }) {
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState('');
  const [muted, setMuted] = useState(false);
  const [permission, setPermission] = useState(notificationPermission);

  const { playNotification, unlockAudio, blocked } = useSound({
    enabled: Boolean(settings.soundOn) && !muted,
  });

  useStaffAlerts({
    orders,
    loading,
    settings: { ...settings, soundOn: Boolean(settings.soundOn) && !muted },
    playNotification,
    notifyPath: '#/waiter',
  });

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [unlockAudio]);

  const liveOrders = useMemo(
    () => orders.filter((order) => LIVE_STATUSES.includes(order.status)),
    [orders],
  );
  const counts = useMemo(
    () => ({
      pending: liveOrders.filter((order) => order.status === 'pending').length,
      preparing: liveOrders.filter((order) => order.status === 'preparing').length,
      ready: liveOrders.filter((order) => order.status === 'ready').length,
    }),
    [liveOrders],
  );
  const visibleOrders = useMemo(
    () => (filter === 'all' ? liveOrders : liveOrders.filter((order) => order.status === filter)),
    [filter, liveOrders],
  );

  const enableAlerts = async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === 'granted') {
      toast.success(STRINGS.waiter.alertsOn);
      vibrate([100, 50, 100]);
    } else if (result === 'denied') {
      toast.error(STRINGS.waiter.alertsBlocked);
    } else {
      toast(STRINGS.waiter.notificationHint, { icon: '🔔', duration: 5000 });
    }
  };

  const toggleSound = async () => {
    if (muted) {
      setMuted(false);
      await unlockAudio();
      toast.success(STRINGS.waiter.soundOn);
    } else {
      setMuted(true);
      toast(STRINGS.waiter.soundOff);
    }
  };

  const advance = async (order) => {
    if (busyId) return;
    const next =
      order.status === 'pending' ? 'preparing' : order.status === 'preparing' ? 'ready' : 'completed';
    setBusyId(order.id);
    try {
      await DB.updateOrder(order.id, { status: next });
      vibrate([70, 40, 110]);
      if (next === 'completed') toast.success(STRINGS.waiter.served);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-brand-cream text-brand-black">
      <header className="relative overflow-hidden bg-brand-black pb-5 pt-4 text-brand-cream">
        <DoodlePattern className="text-white opacity-[0.06]" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-[8px] uppercase tracking-[0.24em] text-brand-cream/45">
                {STRINGS.waiter.kicker}
              </p>
              <div className="mt-1 flex items-end gap-2">
                <p className="font-display text-[34px] leading-none sm:text-[42px]">
                  {settings.shopName || 'KASHI'}
                </p>
                <span className="mb-1 h-2.5 w-2.5 rounded-full bg-brand-red shadow-[0_0_0_4px_rgba(200,0,26,0.25)]" />
              </div>
              <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.16em] text-brand-cream/40">
                {STRINGS.waiter.title} · {STRINGS.waiter.live}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={enableAlerts}
                className={`grid h-10 w-10 place-items-center rounded-full border ${
                  permission === 'granted'
                    ? 'border-emerald-300/25 bg-emerald-400/15 text-emerald-200'
                    : 'border-white/15 bg-white/5 text-brand-cream'
                }`}
                aria-label={STRINGS.waiter.alertsEnable}
                title={
                  permission === 'granted'
                    ? STRINGS.waiter.alertsOn
                    : STRINGS.waiter.alertsEnable
                }
              >
                <BellRing size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className={`grid h-10 w-10 place-items-center rounded-full border ${
                  muted
                    ? 'border-white/15 bg-white/5 text-brand-cream/45'
                    : 'border-white/15 bg-white/5 text-brand-cream'
                }`}
                aria-label={muted ? STRINGS.waiter.soundOff : STRINGS.waiter.soundOn}
              >
                {muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={onLock}
                className="grid h-10 w-10 place-items-center rounded-full bg-brand-red text-brand-cream"
                aria-label={STRINGS.waiter.lock}
                title={STRINGS.waiter.lock}
              >
                <Lock size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              ['new', counts.pending, 'bg-amber-400 text-amber-950'],
              ['kitchen', counts.preparing, 'bg-orange-500 text-white'],
              ['ready', counts.ready, 'bg-emerald-500 text-white'],
            ].map(([label, count, tone]) => (
              <div key={label} className={`rounded-2xl px-3 py-2 ${tone}`}>
                <p className="font-display text-[26px] leading-none">{count}</p>
                <p className="mt-1 text-[7px] font-bold uppercase tracking-[0.13em] opacity-75">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-30 border-b border-black/10 bg-brand-cream/95 px-3 py-2.5 backdrop-blur-md">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto">
          {FILTERS.map((entry) => {
            const count =
              entry.id === 'all' ? liveOrders.length : counts[entry.id] || 0;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setFilter(entry.id)}
                aria-pressed={filter === entry.id}
                className={`font-display inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[9px] uppercase tracking-[0.06em] transition-colors ${
                  filter === entry.id
                    ? 'bg-brand-black text-brand-cream'
                    : 'border border-black/10 bg-white text-brand-black'
                }`}
              >
                {entry.label}
                <span
                  className={`grid h-4 min-w-4 place-items-center rounded-full px-1 text-[8px] leading-none ${
                    filter === entry.id ? 'bg-brand-red text-white' : 'bg-brand-cream text-brand-red'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {settings.soundOn && blocked && !muted ? (
        <div className="mx-auto mt-3 flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <p className="text-[9px] font-medium leading-snug text-amber-900">
            {STRINGS.waiter.soundHint}
          </p>
          <button
            type="button"
            onClick={async () => {
              const ready = await unlockAudio();
              if (ready) toast.success(STRINGS.waiter.soundOn);
              else toast.error(STRINGS.admin.soundBlockedToast);
            }}
            className="font-display min-h-9 rounded-full bg-brand-black px-4 text-[9px] uppercase tracking-[0.06em] text-brand-cream"
          >
            {STRINGS.waiter.enableSound}
          </button>
        </div>
      ) : null}

      <main className="mx-auto max-w-7xl px-4 pb-14 pt-4 sm:px-6">
        {loading ? (
          <div className="grid place-items-center py-20">
            <Loader2 size={28} className="animate-spin text-brand-red" aria-hidden="true" />
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.1em] text-brand-muted">
              {STRINGS.waiter.live}
            </p>
          </div>
        ) : !visibleOrders.length ? (
          <div className="grid min-h-[330px] place-items-center rounded-[28px] border border-dashed border-black/15 bg-white/55 px-6 text-center">
            <div>
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-red/10 text-brand-red">
                <Users size={27} aria-hidden="true" />
              </span>
              <p className="font-display mt-4 text-[24px] uppercase leading-none">
                {STRINGS.waiter.noOrders}
              </p>
              <p className="mx-auto mt-2 max-w-[270px] text-[10px] font-medium leading-relaxed text-brand-muted">
                {STRINGS.waiter.noOrdersText}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleOrders.map((order) => (
              <WaiterOrderCard
                key={order.id}
                order={order}
                settings={settings}
                busy={busyId === order.id}
                onAdvance={() => advance(order)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function WaiterOrderCard({ order, settings, busy, onAdvance }) {
  const tone = STATUS_TONE[order.status] || STATUS_TONE.pending;
  const items = Array.isArray(order.items) ? order.items : [];
  const count = items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const tableNumber = tableNumberFor(order);
  const normalizedNote = String(order.tableNote || '').trim();
  const noteIsJustTable =
    Boolean(tableNumber) && new RegExp(`^table\\s*${tableNumber}$`, 'i').test(normalizedNote);
  const tableNoteExtra = normalizedNote && !noteIsJustTable ? normalizedNote : '';
  const statusLabel =
    order.status === 'pending'
      ? STRINGS.waiter.pending
      : order.status === 'preparing'
        ? STRINGS.waiter.preparing
        : STRINGS.waiter.ready;
  const actionLabel =
    order.status === 'pending'
      ? STRINGS.waiter.start
      : order.status === 'preparing'
        ? STRINGS.waiter.markReady
        : STRINGS.waiter.markServed;
  const ActionIcon =
    order.status === 'pending' ? ChefHat : order.status === 'preparing' ? BellRing : CheckCheck;

  return (
    <article className="overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-soft">
      <div className={`h-1.5 ${tone.strip}`} />
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="min-w-[68px] rounded-2xl bg-brand-red px-2.5 py-2 text-brand-cream">
              <p className="flex items-center gap-1 text-[6.5px] font-bold uppercase tracking-[0.12em] text-brand-cream/70">
                <MapPin size={8} aria-hidden="true" />
                {tableNumber ? 'Table' : STRINGS.waiter.takeaway}
              </p>
              <p className="font-display mt-0.5 text-[32px] leading-none">
                {tableNumber || 'TA'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="font-display text-[27px] leading-none">{order.token || 'ORD-000'}</p>
              <p className="mt-1 flex flex-wrap items-center gap-1 text-[7.5px] font-bold uppercase tracking-[0.08em] text-brand-muted">
                <Clock3 size={9} aria-hidden="true" /> {timeAgo(order.createdAt)}
                <span className="text-black/20">·</span>
                {formatTimeIST(order.createdAt)}
              </p>
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-2 py-1 text-[7px] font-bold uppercase tracking-[0.09em] ${tone.chip}`}>
            {statusLabel}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-brand-cream/65 px-2.5 py-2">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold leading-tight">
              {order.customerName || STRINGS.admin.noCustomerName}
            </p>
            <p className="mt-0.5 text-[7.5px] font-medium uppercase tracking-[0.07em] text-brand-muted">
              {count} {count === 1 ? STRINGS.common.item : STRINGS.waiter.items}
            </p>
          </div>
          {order.phone ? (
            <a
              href={`tel:${order.phone}`}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-brand-black shadow-sm"
              aria-label={`${STRINGS.admin.call} ${order.customerName}`}
            >
              <Phone size={12} aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <ul className="mt-2.5 space-y-1">
          {items.map((item, index) => (
            <li key={`${item.id}-${index}`} className="flex items-start gap-2 text-[10px] leading-snug">
              <span className="font-display grid h-5 min-w-5 shrink-0 place-items-center rounded-md bg-brand-cream px-1 text-[9px] text-brand-red">
                {item.qty}
              </span>
              <span className="min-w-0 flex-1 font-medium text-brand-black">{item.name}</span>
            </li>
          ))}
        </ul>

        {tableNoteExtra ? (
          <p className="mt-2 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[8.5px] font-semibold leading-snug text-amber-950">
            {tableNoteExtra}
          </p>
        ) : null}

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-dashed border-black/10 pt-2">
          <span className={`rounded-full px-2 py-1 text-[7px] font-bold uppercase tracking-[0.08em] ${
            order.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
          }`}>
            {order.paymentStatus === 'paid' ? 'PAID' : order.paymentMode}
          </span>
          <span className="font-display text-[20px] leading-none">{formatCurrency(order.total)}</span>
        </div>

        <button
          type="button"
          onClick={onAdvance}
          disabled={busy}
          className={`font-display mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-3 text-[10px] uppercase tracking-[0.07em] transition-colors disabled:opacity-50 ${tone.action}`}
        >
          {busy ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <ActionIcon size={14} aria-hidden="true" />
          )}
          {actionLabel}
        </button>

        {['pending', 'preparing'].includes(order.status) ? (
          <button
            type="button"
            onClick={() => printKOT(order, settings)}
            className="font-display mt-1.5 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white text-[8px] uppercase tracking-[0.06em] text-brand-black transition-colors hover:border-black"
          >
            <Printer size={11} aria-hidden="true" /> {STRINGS.admin.printKot}
          </button>
        ) : null}
      </div>
    </article>
  );
}
