import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useAnimation } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Delete, LockKeyhole, ShieldCheck } from 'lucide-react';
import DoodlePattern from '../ui/DoodlePattern';
import PillButton from '../ui/PillButton';
import { DEFAULT_PIN, PIN_SESSION_KEY } from '../../config/constants';
import { STRINGS } from '../../config/strings';

export default function AdminLogin({ settings, onUnlock }) {
  const navigate = useNavigate();
  const [pin, setPin] = useState('');
  const controls = useAnimation();
  const expectedPin = String(settings?.pin || DEFAULT_PIN);

  const press = (digit) => {
    setPin((current) => (current.length >= 4 ? current : `${current}${digit}`));
  };

  const submit = async () => {
    if (pin.length !== 4) {
      toast.error('Enter all four digits.');
      return;
    }
    if (pin !== expectedPin) {
      toast.error(STRINGS.admin.wrongPin);
      setPin('');
      await controls.start({
        x: [0, -9, 9, -7, 7, -3, 0],
        transition: { duration: 0.42 },
      });
      return;
    }
    try {
      window.sessionStorage.setItem(PIN_SESSION_KEY, '1');
    } catch {
      // The current tab can stay unlocked without storage.
    }
    onUnlock?.();
  };

  return (
    <div className="on-red relative min-h-[100dvh] overflow-hidden bg-brand-red text-brand-cream">
      <DoodlePattern className="text-white opacity-[0.13]" />
      <div className="absolute inset-0 bg-gradient-to-br from-brand-red via-brand-red to-brand-redDark" />

      <div className="relative z-10 mx-auto grid min-h-[100dvh] max-w-7xl items-stretch gap-0 lg:grid-cols-[1.15fr_.85fr]">
        <section className="relative flex flex-col justify-between px-6 pb-8 pt-7 sm:px-10 lg:px-14 lg:py-12">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-display inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 text-[10px] uppercase tracking-[0.14em] text-brand-cream/85 transition-colors hover:bg-brand-cream hover:text-brand-red"
            >
              <ArrowLeft size={14} aria-hidden="true" /> {STRINGS.admin.backToShop}
            </button>
            <span className="font-display text-[10px] uppercase tracking-[0.24em] text-brand-cream/50">
              Est. 1984
            </span>
          </div>

          <div className="py-14 lg:py-8">
            <p className="font-display inline-flex items-center gap-2 rounded-full bg-brand-black px-3.5 py-2 text-[9px] uppercase tracking-[0.2em] text-brand-cream">
              <ShieldCheck size={12} aria-hidden="true" /> {STRINGS.admin.loginKicker}
            </p>
            <h1 className="font-display mt-5 text-[clamp(66px,17vw,132px)] leading-[0.78] tracking-[-0.03em]">
              {settings?.shopName || 'KASHI'}
              <br />
              <span className="text-brand-cream/25">POS</span>
            </h1>
            <p className="mt-6 max-w-[350px] text-[12px] font-medium leading-relaxed text-brand-cream/70">
              The counter, the kitchen display and the till — one loud little control room for your
              food shop.
            </p>

            <div className="mt-8 grid max-w-md grid-cols-3 gap-2.5">
              {[
                ['01', 'Live orders'],
                ['02', 'Counter till'],
                ['03', 'Sales board'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-2xl border border-white/15 bg-white/[0.07] p-3 backdrop-blur-sm"
                >
                  <p className="font-display text-[20px] leading-none text-brand-cream/45">{number}</p>
                  <p className="mt-2 text-[9px] font-bold uppercase leading-snug tracking-[0.1em] text-brand-cream/80">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden items-end justify-between gap-4 border-t border-white/15 pt-5 lg:flex">
            <p className="max-w-[220px] text-[10px] leading-relaxed text-brand-cream/50">
              Fresh food, fast tokens. Powered by the same menu your customers see.
            </p>
            <p className="font-display text-[9px] uppercase tracking-[0.22em] text-brand-cream/35">
              Owner demo access
            </p>
          </div>
        </section>

        <section className="relative flex items-center justify-center bg-brand-black/35 px-4 py-8 backdrop-blur-md sm:px-8 lg:bg-transparent lg:px-10">
          <motion.div
            animate={controls}
            className="w-full max-w-[390px] rounded-[32px] border border-white/15 bg-brand-cream p-5 text-brand-black shadow-frame sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-display text-[9px] uppercase tracking-[0.22em] text-brand-red">
                  {STRINGS.admin.loginKicker}
                </p>
                <h2 className="font-display mt-1 text-[32px] leading-none">{STRINGS.admin.loginTitle}</h2>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-black text-brand-cream">
                <LockKeyhole size={18} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-[10.5px] font-medium leading-relaxed text-brand-muted">
              {STRINGS.admin.loginText}
            </p>

            <label className="mt-5 block">
              <span className="field-label">{STRINGS.admin.pin}</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                value={pin}
                onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') submit();
                  if (event.key === 'Backspace' && !pin) event.preventDefault();
                }}
                placeholder="••••"
                aria-label={STRINGS.admin.pin}
                autoFocus
                className="font-display h-16 w-full rounded-2xl border-2 border-black/10 bg-white px-5 text-center text-[34px] tracking-[0.55em] text-brand-black outline-none transition-colors placeholder:text-black/20 focus:border-brand-red focus:ring-4 focus:ring-brand-red/10"
              />
            </label>

            <div className="mt-4 grid grid-cols-3 gap-2" aria-label="PIN keypad">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => press(digit)}
                  className="font-display h-12 rounded-xl border border-black/10 bg-white text-[20px] transition-colors hover:border-brand-black hover:bg-brand-black hover:text-brand-cream"
                  aria-label={`Digit ${digit}`}
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPin('')}
                className="font-display h-12 rounded-xl border border-black/10 bg-brand-cream text-[11px] uppercase tracking-[0.08em] text-brand-muted transition-colors hover:border-brand-red hover:text-brand-red"
                aria-label="Clear PIN"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => press('0')}
                className="font-display h-12 rounded-xl border border-black/10 bg-white text-[20px] transition-colors hover:border-brand-black hover:bg-brand-black hover:text-brand-cream"
                aria-label="Digit 0"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setPin((current) => current.slice(0, -1))}
                className="grid h-12 place-items-center rounded-xl border border-black/10 bg-white text-brand-black transition-colors hover:border-brand-black hover:bg-brand-black hover:text-brand-cream"
                aria-label="Delete last digit"
              >
                <Delete size={19} aria-hidden="true" />
              </button>
            </div>

            <PillButton
              variant="red"
              className="mt-4"
              trailingIcon={ArrowRight}
              onClick={submit}
            >
              {STRINGS.admin.login}
            </PillButton>

            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-brand-muted">
                {expectedPin === DEFAULT_PIN ? STRINGS.admin.demoPin : 'Use your owner PIN'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="font-display inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-black px-3 text-[9px] uppercase tracking-[0.08em] text-brand-cream lg:hidden"
              >
                Shop <ArrowRight size={12} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}
