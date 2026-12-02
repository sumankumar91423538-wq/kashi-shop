import { Check, Wallet } from 'lucide-react';
import { CUSTOMER_PAYMENT_METHODS } from '../../config/constants';
import { formatCurrency } from '../../utils/format';
import { STRINGS } from '../../config/strings';

export default function PaymentMethodCard({ value, onChange, total }) {
  return (
    <section className="rounded-[26px] bg-white p-4 text-brand-black shadow-card" aria-labelledby="payment-method-title">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="payment-method-title"
          className="font-display flex items-center gap-2 text-[15px] uppercase tracking-[0.015em]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-red/10 text-brand-red">
            <Wallet size={16} strokeWidth={2.1} aria-hidden="true" />
          </span>
          {STRINGS.checkout.paymentMethod}
        </h2>
        <p className="font-display text-[23px] leading-none text-brand-red">{formatCurrency(total)}</p>
      </div>
      <div className="mt-3 space-y-2" role="radiogroup" aria-label={STRINGS.checkout.paymentMethod}>
        {CUSTOMER_PAYMENT_METHODS.map((method) => {
          const selected = value === method.id;
          return (
            <label
              key={method.id}
              className={`flex min-h-[54px] cursor-pointer items-center gap-3 rounded-[16px] border px-3 py-2 transition-colors ${
                selected
                  ? 'border-brand-red bg-brand-red/[0.045]'
                  : 'border-black/[0.08] bg-brand-cream/35 hover:border-black/20'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.id}
                checked={selected}
                onChange={() => onChange?.(method.id)}
                className="sr-only"
              />
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                  selected ? 'border-brand-red bg-brand-red text-white' : 'border-black/20 bg-white'
                }`}
                aria-hidden="true"
              >
                {selected ? <Check size={12} strokeWidth={3.5} /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[14px] uppercase leading-none">{method.label}</span>
                <span className="mt-1 block text-[9px] leading-snug text-brand-muted">{method.note}</span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
