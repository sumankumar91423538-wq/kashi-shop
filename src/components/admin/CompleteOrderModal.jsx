import { useEffect, useState } from 'react';
import { Banknote, CheckCheck, CreditCard, Smartphone } from 'lucide-react';
import Modal from '../ui/Modal';
import PillButton from '../ui/PillButton';
import { COUNTER_PAYMENT_METHODS } from '../../config/constants';
import { STRINGS } from '../../config/strings';
import { formatCurrency } from '../../utils/format';

const ICONS = {
  Cash: Banknote,
  UPI: Smartphone,
  Card: CreditCard,
};

export default function CompleteOrderModal({ open, order, onClose, onConfirm, loading = false }) {
  const [mode, setMode] = useState('Cash');

  useEffect(() => {
    if (open) setMode(order?.paymentMode && COUNTER_PAYMENT_METHODS.includes(order.paymentMode) ? order.paymentMode : 'Cash');
  }, [open, order]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={STRINGS.admin.paymentModalTitle}
      subtitle={STRINGS.admin.paymentModalText}
      size="sm"
      dismissible={!loading}
      footer={
        <PillButton
          variant="red"
          onClick={() => onConfirm?.(mode)}
          loading={loading}
          trailingIcon={CheckCheck}
        >
          {STRINGS.admin.completeOrder}
        </PillButton>
      }
    >
      <div className="rounded-2xl bg-brand-black px-4 py-3 text-brand-cream">
        <p className="text-[8px] font-bold uppercase tracking-[0.17em] text-brand-cream/55">
          {order?.token || 'Token'} · {STRINGS.common.total}
        </p>
        <p className="font-display mt-1 text-[34px] leading-none">{formatCurrency(order?.total || 0)}</p>
      </div>
      <p className="field-label mt-4">{STRINGS.billing.paymentMode}</p>
      <div className="grid gap-2">
        {COUNTER_PAYMENT_METHODS.map((method) => {
          const Icon = ICONS[method] || Banknote;
          const selected = mode === method;
          return (
            <button
              key={method}
              type="button"
              onClick={() => setMode(method)}
              className={`flex min-h-12 items-center gap-3 rounded-2xl border px-3.5 text-left text-[12px] font-bold uppercase tracking-[0.06em] transition-colors ${
                selected
                  ? 'border-brand-red bg-brand-red text-brand-cream'
                  : 'border-black/10 bg-white text-brand-black hover:border-black/25'
              }`}
              aria-pressed={selected}
            >
              <span
                className={`grid h-8 w-8 place-items-center rounded-full ${
                  selected ? 'bg-white/15' : 'bg-brand-cream'
                }`}
              >
                <Icon size={15} strokeWidth={2.1} aria-hidden="true" />
              </span>
              <span className="flex-1">{method}</span>
              <span
                className={`h-3 w-3 rounded-full border-2 ${
                  selected ? 'border-brand-cream bg-brand-cream' : 'border-black/20'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
