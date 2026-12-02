import { Phone, UserRound } from 'lucide-react';
import { CUSTOMER_ORDER_TYPES } from '../../config/constants';
import { STRINGS } from '../../config/strings';

export default function CheckoutForm({ form, errors, onChange, onOrderType }) {
  return (
    <section
      className="rounded-[26px] bg-white p-4 text-brand-black shadow-card"
      aria-labelledby="checkout-details-title"
    >
      <h2
        id="checkout-details-title"
        className="font-display flex items-center gap-2 text-[15px] uppercase"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-cream">
          <UserRound size={15} strokeWidth={2.2} aria-hidden="true" />
        </span>
        {STRINGS.checkout.yourDetails}
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-3 xs:grid-cols-2">
        <div>
          <label htmlFor="customer-name" className="field-label">
            {STRINGS.checkout.name} <span className="text-brand-red">*</span>
          </label>
          <input
            id="customer-name"
            name="name"
            autoComplete="name"
            value={form.name}
            maxLength={60}
            onChange={(event) => onChange?.('name', event.target.value)}
            placeholder={STRINGS.checkout.namePlaceholder}
            className="input-clean bg-brand-cream/30"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'customer-name-error' : undefined}
          />
          {errors.name ? (
            <p id="customer-name-error" className="mt-1 text-[10px] font-medium text-brand-red" role="alert">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="customer-phone" className="field-label">
            {STRINGS.checkout.phone} <span className="text-brand-red">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-brand-muted">
              +91
            </span>
            <input
              id="customer-phone"
              name="phone"
              inputMode="numeric"
              autoComplete="tel-national"
              value={form.phone}
              maxLength={10}
              onChange={(event) =>
                onChange?.('phone', event.target.value.replace(/\D/g, '').slice(0, 10))
              }
              placeholder={STRINGS.checkout.phonePlaceholder}
              className="input-clean bg-brand-cream/30 pl-12 tracking-[0.06em]"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'customer-phone-error' : undefined}
            />
          </div>
          {errors.phone ? (
            <p id="customer-phone-error" className="mt-1 text-[10px] font-medium text-brand-red" role="alert">
              {errors.phone}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="table-note" className="field-label">
          {STRINGS.checkout.table} <span className="font-normal normal-case tracking-normal">({STRINGS.common.optional})</span>
        </label>
        <input
          id="table-note"
          name="tableNote"
          value={form.tableNote}
          maxLength={90}
          onChange={(event) => onChange?.('tableNote', event.target.value)}
          placeholder={STRINGS.checkout.tablePlaceholder}
          className="input-clean bg-brand-cream/30"
          aria-invalid={Boolean(errors.tableNote)}
          aria-describedby={errors.tableNote ? 'table-note-error' : undefined}
        />
        {errors.tableNote ? (
          <p id="table-note-error" className="mt-1 text-[10px] font-medium text-brand-red" role="alert">
            {errors.tableNote}
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        <p className="field-label">{STRINGS.checkout.orderType}</p>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={STRINGS.checkout.orderType}>
          {CUSTOMER_ORDER_TYPES.map((type) => {
            const selected = form.orderType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onOrderType?.(type.id)}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-full border-2 text-[11px] font-bold uppercase tracking-[0.05em] transition-colors ${
                  selected
                    ? 'border-brand-black bg-brand-black text-brand-cream'
                    : 'border-black/10 bg-brand-cream/40 text-brand-black hover:border-black/30'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${selected ? 'bg-brand-red' : 'bg-black/20'}`}
                  aria-hidden="true"
                />
                {type.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[9px] font-medium leading-snug text-brand-muted">
          <Phone size={11} className="shrink-0" aria-hidden="true" />
          {STRINGS.checkout.secure}
        </p>
      </div>
    </section>
  );
}
