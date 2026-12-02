import Modal from '../ui/Modal';
import PillButton from '../ui/PillButton';
import { STRINGS } from '../../config/strings';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  text,
  confirmLabel,
  cancelLabel = STRINGS.common.cancel,
  tone = 'red',
  loading = false,
  children,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      dismissible={!loading}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <PillButton variant="ghost" size="sm" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </PillButton>
          <PillButton
            variant={tone === 'red' ? 'red' : 'black'}
            size="sm"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel || STRINGS.common.confirm}
          </PillButton>
        </div>
      }
    >
      <p className="text-[12px] font-medium leading-relaxed text-brand-muted">{text}</p>
      {children}
    </Modal>
  );
}
