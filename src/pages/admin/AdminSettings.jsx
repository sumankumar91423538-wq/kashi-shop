import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  BellRing,
  Check,
  Cloud,
  Database,
  Download,
  ExternalLink,
  HardDrive,
  Loader2,
  LockKeyhole,
  Percent,
  Printer,
  ReceiptText,
  RefreshCw,
  Save,
  ShieldCheck,
  Smartphone,
  Store,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import PillButton from '../../components/ui/PillButton';
import { useAdminData } from '../../context/AdminDataContext';
import useSound from '../../hooks/useSound';
import usePwaInstall from '../../hooks/usePwaInstall';
import DB from '../../data/db';
import { useCartStore } from '../../store/useCartStore';
import { useFavStore } from '../../store/useFavStore';
import { GST_PRESETS } from '../../config/constants';
import { STRINGS } from '../../config/strings';
import { isValidPin, isValidTax, trimTo } from '../../utils/validators';
import { formatCurrency } from '../../utils/format';
import {
  notificationPermission,
  requestNotificationPermission,
} from '../../utils/alerts';

function blankFormFrom(settings) {
  return {
    shopName: settings.shopName || '',
    tagline: settings.tagline || '',
    heroHeadline: settings.heroHeadline || '',
    address: settings.address || '',
    phone: settings.phone || '',
    gstin: settings.gstin || '',
    taxPercent: String(settings.taxPercent ?? 0),
    receiptWidth: String(settings.receiptWidth) === '58' ? '58' : '80',
    upiId: settings.upiId || '',
    pin: String(settings.pin || ''),
    staffPin: String(settings.staffPin || ''),
    soundOn: Boolean(settings.soundOn),
    repeatAlerts: settings.repeatAlerts !== false,
  };
}

export default function AdminSettings() {
  const { settings, settingsLoading, saveSettings } = useAdminData();
  const { testSound } = useSound({ enabled: true });
  const { canInstall, installed, isIos, promptInstall } = usePwaInstall();
  const resetCart = useCartStore((state) => state.resetCart);
  const clearFavourites = useFavStore((state) => state.clear);

  const baseline = useMemo(() => blankFormFrom(settings), [settings]);
  const [form, setForm] = useState(baseline);
  const [pinConfirm, setPinConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testingSound, setTestingSound] = useState(false);
  const [updatingSound, setUpdatingSound] = useState(false);
  const [permission, setPermission] = useState(notificationPermission);
  const [askingAlerts, setAskingAlerts] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [dangerAction, setDangerAction] = useState('');
  const [dangerBusy, setDangerBusy] = useState(false);
  const [backendVersion, setBackendVersion] = useState(0);
  const [backend, setBackend] = useState({
    loading: true,
    mode: '',
    cloudConfigured: false,
  });

  useEffect(() => {
    if (dirty) return;
    setForm(baseline);
    setPinConfirm('');
  }, [baseline, dirty]);

  useEffect(() => {
    let active = true;
    setBackend((current) => ({ ...current, loading: true }));
    DB.getBackendInfo()
      .then((info) => {
        if (active) setBackend({ ...info, loading: false });
      })
      .catch(() => {
        if (active) {
          setBackend({ loading: false, mode: 'local', cloudConfigured: false });
        }
      });
    return () => {
      active = false;
    };
  }, [backendVersion]);

  const setField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const handleSave = async (event) => {
    event?.preventDefault?.();
    if (saving) return;

    const nextErrors = {};
    const shopName = form.shopName.trim();
    if (!shopName) nextErrors.shopName = STRINGS.settings.shopNameRequired;
    if (!isValidTax(form.taxPercent)) nextErrors.taxPercent = STRINGS.settings.invalidTax;
    if (!isValidPin(form.pin)) {
      nextErrors.pin = STRINGS.settings.pinError;
    } else if (form.pin !== String(settings.pin) && form.pin !== pinConfirm) {
      nextErrors.pinConfirm = STRINGS.settings.pinMismatch;
    }
    if (!isValidPin(form.staffPin)) {
      nextErrors.staffPin = STRINGS.settings.pinError;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error(STRINGS.validation.checkFields);
      return;
    }

    setSaving(true);
    try {
      await saveSettings({
        shopName: trimTo(shopName, 60),
        tagline: trimTo(form.tagline.trim(), 90),
        heroHeadline: trimTo(form.heroHeadline.trim(), 90),
        address: trimTo(form.address.trim(), 180),
        phone: trimTo(form.phone.trim(), 20),
        gstin: trimTo(form.gstin.trim(), 20),
        taxPercent: Math.min(50, Math.max(0, Number(form.taxPercent) || 0)),
        receiptWidth: form.receiptWidth === '58' ? '58' : '80',
        upiId: trimTo(form.upiId.trim(), 80),
        pin: form.pin,
        staffPin: form.staffPin,
        soundOn: form.soundOn,
        repeatAlerts: Boolean(form.repeatAlerts),
      });
      setDirty(false);
      setPinConfirm('');
      setErrors({});
      toast.success(STRINGS.settings.saved);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setSaving(false);
    }
  };

  const toggleSound = async () => {
    if (updatingSound) return;
    const next = !form.soundOn;
    setUpdatingSound(true);
    try {
      await saveSettings({ soundOn: next });
      setForm((current) => ({ ...current, soundOn: next }));
      if (next) toast.success(STRINGS.admin.soundOn);
      else toast.success(STRINGS.admin.soundOff);
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setUpdatingSound(false);
    }
  };

  const playTest = async () => {
    if (testingSound) return;
    setTestingSound(true);
    try {
      const ready = await testSound();
      if (ready) toast.success(STRINGS.admin.soundTestReady);
      else toast.error(STRINGS.admin.soundBlockedToast);
    } finally {
      setTestingSound(false);
    }
  };

  const enableAlerts = async () => {
    if (askingAlerts) return;
    setAskingAlerts(true);
    try {
      const result = await requestNotificationPermission();
      setPermission(result);
      if (result === 'granted') toast.success(STRINGS.settings.alertsGranted);
      else if (result === 'denied') toast.error(STRINGS.settings.alertsBlocked);
      else toast(STRINGS.settings.alertsHint);
    } finally {
      setAskingAlerts(false);
    }
  };

  const installApp = async () => {
    if (installing) return;
    setInstalling(true);
    try {
      const result = await promptInstall();
      if (result === 'accepted') toast.success(STRINGS.settings.installed);
      else if (result === 'unavailable') toast(STRINGS.settings.installUnavailable, { icon: '📲' });
    } finally {
      setInstalling(false);
    }
  };

  const runDanger = async () => {
    if (!dangerAction || dangerBusy) return;
    setDangerBusy(true);
    try {
      if (dangerAction === 'clear') {
        await DB.clearTodayOrders();
        toast.success(STRINGS.settings.clearTodayDone);
      } else {
        await DB.resetAllData();
        resetCart();
        clearFavourites();
        setDirty(false);
        setPinConfirm('');
        setErrors({});
        setBackendVersion((value) => value + 1);
        toast.success(STRINGS.settings.resetDone);
      }
      setDangerAction('');
    } catch (error) {
      toast.error(error?.message || STRINGS.errors.generic);
    } finally {
      setDangerBusy(false);
    }
  };

  const previewSubtotal = 240;
  const previewTax = Math.round((previewSubtotal * (Number(form.taxPercent) || 0)) / 100);
  const previewTotal = previewSubtotal + previewTax;
  const backendTone = backend.loading
    ? 'bg-slate-100 text-slate-600'
    : backend.mode === 'supabase'
      ? 'bg-emerald-50 text-emerald-800'
      : 'bg-amber-50 text-amber-900';
  const BackendIcon = backend.mode === 'supabase' ? Cloud : HardDrive;
  const backendLabel = backend.loading
    ? STRINGS.admin.checkingBackend
    : backend.mode === 'supabase'
      ? STRINGS.admin.cloudMode
      : STRINGS.admin.localMode;
  const alertsReady = permission === 'granted';
  const alertsUnsupported = permission === 'unsupported';
  const alertsLabel = alertsReady
    ? STRINGS.settings.alertsGranted
    : permission === 'denied'
      ? STRINGS.settings.alertsBlocked
      : alertsUnsupported
        ? STRINGS.settings.alertsNotSupported
        : STRINGS.settings.alertsHint;

  return (
    <>
      <form onSubmit={handleSave} className="space-y-5">
        <AdminPageHeader
          kicker={STRINGS.admin.settingsKicker}
          title={STRINGS.admin.settings}
          subtitle={STRINGS.settings.subtitle}
          actions={
            <PillButton
              type="submit"
              variant="red"
              size="sm"
              fullWidth={false}
              loading={saving}
              icon={Save}
            >
              {STRINGS.admin.saveSettings}
            </PillButton>
          }
        />

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-4">
            <section className="admin-card p-4 sm:p-5" aria-labelledby="settings-brand">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-red/10 text-brand-red">
                  <Store size={16} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="settings-brand" className="font-display text-[22px] leading-none">
                    {STRINGS.settings.brand}
                  </h2>
                  <p className="mt-1 text-[9px] font-medium leading-relaxed text-brand-muted">
                    Shown on the customer hero, bills and QR posters.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="settings-shop-name" className="field-label">
                    {STRINGS.settings.shopName} <span className="text-brand-red">*</span>
                  </label>
                  <input
                    id="settings-shop-name"
                    value={form.shopName}
                    onChange={(event) => setField('shopName', event.target.value)}
                    maxLength={60}
                    className="input-clean"
                    aria-invalid={Boolean(errors.shopName)}
                  />
                  {errors.shopName ? (
                    <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.shopName}</p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="settings-phone" className="field-label">
                    {STRINGS.settings.phone}
                  </label>
                  <input
                    id="settings-phone"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(event) => setField('phone', event.target.value)}
                    maxLength={20}
                    className="input-clean"
                  />
                </div>
                <div>
                  <label htmlFor="settings-tagline" className="field-label">
                    {STRINGS.settings.tagline}
                  </label>
                  <input
                    id="settings-tagline"
                    value={form.tagline}
                    onChange={(event) => setField('tagline', event.target.value)}
                    maxLength={90}
                    className="input-clean"
                  />
                </div>
                <div>
                  <label htmlFor="settings-gstin" className="field-label">
                    {STRINGS.settings.gstin} <span className="font-normal normal-case tracking-normal">({STRINGS.common.optional})</span>
                  </label>
                  <input
                    id="settings-gstin"
                    value={form.gstin}
                    onChange={(event) => setField('gstin', event.target.value)}
                    maxLength={20}
                    className="input-clean"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="settings-headline" className="field-label">
                    {STRINGS.settings.heroHeadline}
                  </label>
                  <input
                    id="settings-headline"
                    value={form.heroHeadline}
                    onChange={(event) => setField('heroHeadline', event.target.value)}
                    maxLength={90}
                    className="input-clean"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="settings-address" className="field-label">
                    {STRINGS.settings.address}
                  </label>
                  <textarea
                    id="settings-address"
                    value={form.address}
                    onChange={(event) => setField('address', event.target.value)}
                    maxLength={180}
                    rows={2}
                    className="input-clean h-auto min-h-[66px] resize-none py-2.5"
                  />
                </div>
              </div>
            </section>

            <div className="grid gap-4 lg:grid-cols-2">
              <section className="admin-card p-4 sm:p-5" aria-labelledby="settings-receipt">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-cream text-brand-red">
                    <ReceiptText size={16} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="settings-receipt" className="font-display text-[22px] leading-none">
                      Bill & tax
                    </h2>
                    <p className="mt-1 text-[9px] font-medium leading-relaxed text-brand-muted">
                      Applies to self orders and counter bills.
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="settings-tax" className="field-label">
                    {STRINGS.settings.taxPercent}
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <input
                        id="settings-tax"
                        type="number"
                        min="0"
                        max="50"
                        step="0.5"
                        inputMode="decimal"
                        value={form.taxPercent}
                        onChange={(event) => setField('taxPercent', event.target.value)}
                        className="input-clean pr-9"
                        aria-invalid={Boolean(errors.taxPercent)}
                      />
                      <Percent
                        size={14}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="flex shrink-0 gap-1">
                      {GST_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setField('taxPercent', String(preset))}
                          className={`grid h-9 min-w-9 place-items-center rounded-full border text-[9px] font-bold transition-colors ${
                            Number(form.taxPercent) === preset
                              ? 'border-brand-black bg-brand-black text-brand-cream'
                              : 'border-black/10 bg-white text-brand-black hover:border-black/30'
                          }`}
                          aria-pressed={Number(form.taxPercent) === preset}
                        >
                          {preset}%
                        </button>
                      ))}
                    </div>
                  </div>
                  {errors.taxPercent ? (
                    <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.taxPercent}</p>
                  ) : null}
                </div>

                <div className="mt-4">
                  <p className="field-label">{STRINGS.settings.receiptWidth}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['58', '80'].map((width) => {
                      const selected = form.receiptWidth === width;
                      return (
                        <button
                          key={width}
                          type="button"
                          onClick={() => setField('receiptWidth', width)}
                          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border text-[10px] font-bold uppercase tracking-[0.06em] transition-colors ${
                            selected
                              ? 'border-brand-red bg-brand-red text-brand-cream'
                              : 'border-black/10 bg-white text-brand-black hover:border-black/30'
                          }`}
                          aria-pressed={selected}
                        >
                          <Printer size={14} aria-hidden="true" />
                          {width === '58' ? STRINGS.settings.receipt58 : STRINGS.settings.receipt80}
                          {selected ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="settings-upi" className="field-label">
                    {STRINGS.settings.upiId}
                  </label>
                  <div className="relative">
                    <Smartphone
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
                      aria-hidden="true"
                    />
                    <input
                      id="settings-upi"
                      value={form.upiId}
                      onChange={(event) => setField('upiId', event.target.value)}
                      maxLength={80}
                      placeholder="shop@okhdfcbank"
                      className="input-clean pl-9"
                      autoComplete="off"
                    />
                  </div>
                  <p className="mt-1.5 text-[8.5px] font-medium leading-relaxed text-brand-muted">
                    {STRINGS.settings.upiHint}
                  </p>
                </div>
              </section>

              <section className="admin-card p-4 sm:p-5" aria-labelledby="settings-access">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-black text-brand-cream">
                    <LockKeyhole size={16} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="settings-access" className="font-display text-[22px] leading-none">
                      {STRINGS.settings.pinSection}
                    </h2>
                    <p className="mt-1 text-[9px] font-medium leading-relaxed text-brand-muted">
                      Keep the till locked when the counter is unattended.
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="settings-pin" className="field-label">
                      {STRINGS.settings.newPin}
                    </label>
                    <input
                      id="settings-pin"
                      type="password"
                      inputMode="numeric"
                      autoComplete="new-password"
                      maxLength={4}
                      value={form.pin}
                      onChange={(event) =>
                        setField('pin', event.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      placeholder="••••"
                      className="input-clean font-display text-center text-[20px] tracking-[0.45em]"
                      aria-invalid={Boolean(errors.pin)}
                    />
                    {errors.pin ? (
                      <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.pin}</p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor="settings-pin-confirm" className="field-label">
                      {STRINGS.settings.pinConfirm}
                    </label>
                    <input
                      id="settings-pin-confirm"
                      type="password"
                      inputMode="numeric"
                      autoComplete="new-password"
                      maxLength={4}
                      value={pinConfirm}
                      onChange={(event) => {
                        setPinConfirm(event.target.value.replace(/\D/g, '').slice(0, 4));
                        setErrors((current) => {
                          if (!current.pinConfirm) return current;
                          const next = { ...current };
                          delete next.pinConfirm;
                          return next;
                        });
                      }}
                      placeholder="••••"
                      className="input-clean font-display text-center text-[20px] tracking-[0.45em]"
                      aria-invalid={Boolean(errors.pinConfirm)}
                    />
                    {errors.pinConfirm ? (
                      <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.pinConfirm}</p>
                    ) : null}
                  </div>
                </div>
                <p className="mt-2 rounded-xl bg-brand-cream/70 px-3 py-2 text-[8.5px] font-medium leading-relaxed text-brand-muted">
                  {STRINGS.admin.demoPin} · {STRINGS.settings.resetPinNote}
                </p>

                <div className="mt-4 rounded-2xl border border-black/[0.07] bg-brand-cream/45 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                          form.soundOn
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-black/[0.06] text-brand-muted'
                        }`}
                      >
                        {form.soundOn ? (
                          <Volume2 size={16} aria-hidden="true" />
                        ) : (
                          <VolumeX size={16} aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-[15px] uppercase leading-none">
                          {STRINGS.settings.sound}
                        </p>
                        <p className="mt-1 text-[8.5px] font-medium leading-snug text-brand-muted">
                          {STRINGS.settings.soundHint}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.soundOn}
                      aria-label={STRINGS.settings.sound}
                      onClick={toggleSound}
                      disabled={updatingSound || settingsLoading}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
                        form.soundOn ? 'bg-emerald-700' : 'bg-black/15'
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                          form.soundOn ? 'left-6' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={playTest}
                    disabled={testingSound}
                    className="font-display mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 text-[9px] uppercase tracking-[0.06em] transition-colors hover:border-black disabled:opacity-50"
                  >
                    {testingSound ? (
                      <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Volume2 size={12} aria-hidden="true" />
                    )}
                    {STRINGS.admin.soundTest}
                  </button>
                </div>
              </section>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <section className="admin-card p-4 sm:p-5" aria-labelledby="settings-staff">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-black text-brand-cream">
                    <Users size={16} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="settings-staff" className="font-display text-[22px] leading-none">
                      {STRINGS.settings.staffSection}
                    </h2>
                    <p className="mt-1 text-[9px] font-medium leading-relaxed text-brand-muted">
                      {STRINGS.settings.staffHint}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="settings-staff-pin" className="field-label">
                    {STRINGS.settings.staffPin}
                  </label>
                  <input
                    id="settings-staff-pin"
                    type="password"
                    inputMode="numeric"
                    autoComplete="new-password"
                    maxLength={4}
                    value={form.staffPin}
                    onChange={(event) =>
                      setField('staffPin', event.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    placeholder="••••"
                    className="input-clean font-display max-w-[150px] text-center text-[20px] tracking-[0.45em]"
                    aria-invalid={Boolean(errors.staffPin)}
                  />
                  {errors.staffPin ? (
                    <p className="mt-1 text-[9px] font-medium text-brand-red">{errors.staffPin}</p>
                  ) : (
                    <p className="mt-1 text-[8.5px] font-medium leading-relaxed text-brand-muted">
                      {STRINGS.settings.staffPinHint}
                    </p>
                  )}
                </div>

                <div className="mt-3 rounded-2xl border border-black/[0.07] bg-brand-cream/45 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                          form.repeatAlerts
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-black/[0.06] text-brand-muted'
                        }`}
                      >
                        <BellRing size={16} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-[15px] uppercase leading-none">
                          {STRINGS.settings.repeatAlerts}
                        </p>
                        <p className="mt-1 text-[8.5px] font-medium leading-snug text-brand-muted">
                          {STRINGS.settings.repeatAlertsHint}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.repeatAlerts}
                      aria-label={STRINGS.settings.repeatAlerts}
                      onClick={() => setField('repeatAlerts', !form.repeatAlerts)}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                        form.repeatAlerts ? 'bg-amber-500' : 'bg-black/15'
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                          form.repeatAlerts ? 'left-6' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="mt-2 text-[8px] font-medium leading-relaxed text-brand-muted/85">
                    {STRINGS.settings.alertsHint}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={enableAlerts}
                      disabled={askingAlerts || alertsReady || alertsUnsupported}
                      className={`font-display inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[9px] uppercase tracking-[0.06em] transition-colors ${
                        alertsReady
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'border border-black/10 bg-white text-brand-black hover:border-black'
                      } disabled:opacity-75`}
                    >
                      {askingAlerts ? (
                        <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <BellRing size={12} aria-hidden="true" />
                      )}
                      {alertsReady
                        ? STRINGS.settings.alertsGranted
                        : STRINGS.settings.alertsEnable}
                    </button>
                    <p className="text-[8.5px] font-medium leading-snug text-brand-muted">
                      {alertsLabel}
                    </p>
                  </div>
                </div>

                <a
                  href="#/waiter"
                  className="font-display mt-3 inline-flex min-h-10 w-full items-center justify-between gap-2 rounded-full bg-brand-red px-4 text-[10px] uppercase tracking-[0.06em] text-brand-cream transition-colors hover:bg-brand-redDark"
                >
                  <span className="inline-flex items-center gap-2">
                    <Users size={14} aria-hidden="true" /> {STRINGS.settings.openWaiter}
                  </span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </section>

              <section className="admin-card p-4 sm:p-5" aria-labelledby="settings-install">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-red/10 text-brand-red">
                    <Download size={16} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="settings-install" className="font-display text-[22px] leading-none">
                      {STRINGS.settings.installSection}
                    </h2>
                    <p className="mt-1 text-[9px] font-medium leading-relaxed text-brand-muted">
                      {STRINGS.settings.installHint}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-black/[0.07] bg-brand-cream/45 p-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-black text-brand-cream">
                    <Smartphone size={19} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[15px] uppercase leading-none">
                      {installed ? STRINGS.settings.installed : STRINGS.settings.installSection}
                    </p>
                    <p className="mt-1 text-[8.5px] font-medium leading-snug text-brand-muted">
                      {installed
                        ? STRINGS.settings.installed
                        : isIos
                          ? STRINGS.settings.installIos
                          : STRINGS.settings.installUnavailable}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={installApp}
                  disabled={installing || installed}
                  className="font-display mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-black px-4 text-[10px] uppercase tracking-[0.06em] text-brand-cream transition-colors hover:bg-brand-red disabled:opacity-60"
                >
                  {installing ? (
                    <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                  ) : installed ? (
                    <Check size={13} strokeWidth={3} aria-hidden="true" />
                  ) : (
                    <Download size={13} aria-hidden="true" />
                  )}
                  {installed
                    ? STRINGS.settings.installed
                    : canInstall
                      ? STRINGS.settings.installReady
                      : STRINGS.settings.installSection}
                </button>
                <p className="mt-2 text-[8px] font-medium leading-relaxed text-brand-muted/85">
                  {STRINGS.settings.installHint}
                </p>
              </section>
            </div>

            <section className="admin-card p-4 sm:p-5" aria-labelledby="settings-backend">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-red/10 text-brand-red">
                    <Database size={16} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="settings-backend" className="font-display text-[22px] leading-none">
                      {STRINGS.admin.dataSource}
                    </h2>
                    <p className="mt-1 text-[9px] font-medium leading-relaxed text-brand-muted">
                      {STRINGS.admin.dataSourceHint}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-[8px] font-bold uppercase tracking-[0.1em] ${backendTone}`}
                  >
                    {backend.loading ? (
                      <Loader2 size={11} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <BackendIcon size={11} aria-hidden="true" />
                    )}
                    {backendLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBackendVersion((value) => value + 1)}
                    disabled={backend.loading}
                    className="grid h-8 w-8 place-items-center rounded-full border border-black/10 bg-white text-brand-muted transition-colors hover:border-black hover:text-brand-black disabled:opacity-50"
                    aria-label={STRINGS.admin.refreshBackend}
                    title={STRINGS.admin.refreshBackend}
                  >
                    <RefreshCw size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="mt-3 rounded-xl bg-brand-cream/65 px-3 py-2.5 text-[9px] font-medium leading-relaxed text-brand-muted">
                {backend.loading
                  ? STRINGS.admin.checkingBackend
                  : backend.mode === 'supabase'
                    ? STRINGS.admin.cloudReady
                    : backend.cloudConfigured
                      ? STRINGS.admin.cloudSetup
                      : STRINGS.admin.localReady}
              </p>
              {!backend.loading && backend.cloudConfigured && backend.mode !== 'supabase' ? (
                <p className="mt-2 flex items-center gap-1.5 text-[8.5px] font-semibold text-amber-900">
                  <code className="rounded bg-amber-100 px-1.5 py-0.5">supabase/schema.sql</code>
                  is the one-time setup file in this project.
                </p>
              ) : null}
            </section>

            <section
              className="rounded-[20px] border border-red-200 bg-red-50/60 p-4 sm:p-5"
              aria-labelledby="settings-danger"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-red-100 text-red-700">
                  <AlertTriangle size={16} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="settings-danger" className="font-display text-[22px] leading-none text-red-900">
                    {STRINGS.settings.danger}
                  </h2>
                  <p className="mt-1 text-[9px] font-medium leading-relaxed text-red-800/80">
                    {STRINGS.settings.dangerHint}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-2xl border border-red-100 bg-white/75 p-3">
                  <p className="font-display text-[14px] uppercase leading-none text-brand-black">
                    {STRINGS.settings.clearToday}
                  </p>
                  <p className="mt-1 min-h-[28px] text-[8.5px] font-medium leading-snug text-brand-muted">
                    {STRINGS.settings.clearTodayHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDangerAction('clear')}
                    className="font-display mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 text-[9px] uppercase tracking-[0.06em] text-red-700 transition-colors hover:bg-red-600 hover:text-white"
                  >
                    <RefreshCw size={12} aria-hidden="true" />
                    {STRINGS.settings.clearToday}
                  </button>
                </div>
                <div className="rounded-2xl border border-red-100 bg-white/75 p-3">
                  <p className="font-display text-[14px] uppercase leading-none text-brand-black">
                    {STRINGS.settings.resetAll}
                  </p>
                  <p className="mt-1 min-h-[28px] text-[8.5px] font-medium leading-snug text-brand-muted">
                    {STRINGS.settings.resetAllHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDangerAction('reset')}
                    className="font-display mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-red-700 px-3.5 text-[9px] uppercase tracking-[0.06em] text-white transition-colors hover:bg-red-800"
                  >
                    <AlertTriangle size={12} aria-hidden="true" />
                    {STRINGS.settings.resetAll}
                  </button>
                </div>
              </div>
            </section>
          </div>

          <aside className="min-w-0 xl:sticky xl:top-4">
            <div className="admin-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-brand-muted">
                    {STRINGS.settings.preview}
                  </p>
                  <h2 className="font-display mt-1 text-[24px] leading-none">
                    {STRINGS.admin.receiptPreview}
                  </h2>
                </div>
                <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-brand-black px-2.5 text-[8px] font-bold uppercase tracking-[0.08em] text-brand-cream">
                  <Printer size={11} aria-hidden="true" />
                  {form.receiptWidth} mm
                </span>
              </div>

              <div className="mt-4 rounded-[18px] bg-[#efe3cf] p-3">
                <div
                  className={`mx-auto w-full rounded-[4px] bg-white px-3 py-4 text-brand-black shadow-soft ${
                    form.receiptWidth === '58' ? 'max-w-[190px]' : 'max-w-[262px]'
                  }`}
                >
                  <div className="text-center">
                    <p className="font-display truncate text-[23px] uppercase leading-[0.86]">
                      {form.shopName || STRINGS.common.shopFallback}
                    </p>
                    <p className="mt-1.5 text-[6px] font-bold uppercase tracking-[0.18em] text-brand-muted">
                      {form.tagline || STRINGS.splash.kicker}
                    </p>
                    {form.address ? (
                      <p className="mt-1 text-[6.5px] leading-relaxed text-brand-muted">{form.address}</p>
                    ) : null}
                    {form.phone ? (
                      <p className="mt-0.5 text-[6.5px] text-brand-muted">Phone: {form.phone}</p>
                    ) : null}
                    {form.gstin ? (
                      <p className="mt-0.5 text-[6.5px] text-brand-muted">GSTIN: {form.gstin}</p>
                    ) : null}
                  </div>

                  <div className="my-2.5 border-t border-dashed border-black/30" />

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[6px] font-bold uppercase tracking-[0.14em] text-brand-muted">
                        Token
                      </p>
                      <p className="font-display mt-0.5 text-[19px] leading-none">
                        {STRINGS.admin.sampleToken}
                      </p>
                    </div>
                    <span className="rounded-full border border-black/20 px-2 py-0.5 text-[6px] font-bold uppercase tracking-[0.06em]">
                      Dine-in
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-1.5 border-t border-dashed border-black/20 pt-2">
                    <div className="flex items-start justify-between gap-2 text-[7.5px]">
                      <span>
                        <span className="font-bold">1×</span> {STRINGS.admin.sampleItemOne}
                      </span>
                      <span className="font-semibold tabular-nums">{formatCurrency(160)}</span>
                    </div>
                    <div className="flex items-start justify-between gap-2 text-[7.5px]">
                      <span>
                        <span className="font-bold">1×</span> {STRINGS.admin.sampleItemTwo}
                      </span>
                      <span className="font-semibold tabular-nums">{formatCurrency(80)}</span>
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-1 border-t border-dashed border-black/20 pt-2 text-[7.5px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-brand-muted">{STRINGS.billing.subtotal}</span>
                      <span className="font-semibold">{formatCurrency(previewSubtotal)}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-brand-muted">{STRINGS.billing.tax}</span>
                      <span className="font-semibold">{formatCurrency(previewTax)}</span>
                    </div>
                    <div className="flex items-end justify-between gap-2 border-t border-black/15 pt-1.5">
                      <span className="font-display text-[12px] uppercase">{STRINGS.billing.total}</span>
                      <span className="font-display text-[18px] leading-none">
                        {formatCurrency(previewTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 text-center">
                    {form.upiId ? (
                      <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-brand-cream px-2 py-1 text-[6px] font-bold uppercase tracking-[0.05em]">
                        <Smartphone size={8} aria-hidden="true" /> UPI · {form.upiId}
                      </span>
                    ) : (
                      <span className="text-[6px] font-medium text-brand-muted">
                        UPI QR hidden · add a UPI ID to show it
                      </span>
                    )}
                    <p className="mt-2 font-display text-[7px] uppercase tracking-[0.12em]">
                      {STRINGS.print.thankYou}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-2.5 flex items-start gap-1.5 text-[8.5px] font-medium leading-relaxed text-brand-muted">
                <ShieldCheck size={12} className="mt-0.5 shrink-0 text-brand-red" aria-hidden="true" />
                {STRINGS.admin.receiptPreviewHint}
              </p>

              <div className="mt-4 border-t border-black/10 pt-3">
                <PillButton
                  type="submit"
                  variant="red"
                  size="sm"
                  loading={saving}
                  icon={Save}
                >
                  {STRINGS.admin.saveSettings}
                </PillButton>
                <p
                  className={`mt-2 flex items-center gap-1.5 text-[8.5px] font-medium ${
                    dirty ? 'text-amber-800' : 'text-brand-muted'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${dirty ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  />
                  {dirty ? STRINGS.admin.unsavedChanges : STRINGS.admin.allSaved}
                </p>
                <p className="mt-1 text-[8px] leading-relaxed text-brand-muted/80">
                  {STRINGS.admin.allSavedHint}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </form>

      <ConfirmDialog
        open={Boolean(dangerAction)}
        onClose={() => (dangerBusy ? null : setDangerAction(''))}
        onConfirm={runDanger}
        title={
          dangerAction === 'clear'
            ? STRINGS.settings.clearTodayTitle
            : STRINGS.settings.resetAllTitle
        }
        text={
          dangerAction === 'clear'
            ? `${STRINGS.settings.clearTodayText} ${STRINGS.settings.dangerHint}`
            : `${STRINGS.settings.resetAllText} ${STRINGS.settings.resetPinNote}`
        }
        confirmLabel={
          dangerAction === 'clear'
            ? STRINGS.settings.clearTodayConfirm
            : STRINGS.settings.resetAllConfirm
        }
        loading={dangerBusy}
      />
    </>
  );
}
