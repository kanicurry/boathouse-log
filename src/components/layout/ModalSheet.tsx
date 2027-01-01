import { useEffect, type ReactNode } from 'react';
import { CloseIcon } from '../icons/MinimalIcons';

interface ModalSheetProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

export function ModalSheet({ open, title, subtitle, onClose, children }: ModalSheetProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-40 flex items-end justify-center bg-navy-deep/40 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[86dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-2xl border border-rule bg-paper sm:rounded-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-rule bg-paper-surface px-4 py-3">
          <div>
            <h2 className="text-[14px] font-semibold tracking-tight text-navy">{title}</h2>
            {subtitle && (
              <p className="text-[10px] tracking-widest text-ink-tertiary">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-ink-secondary transition-colors hover:bg-paper-subtle hover:text-navy"
          >
            <CloseIcon className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div className="safe-bottom overflow-y-auto px-4 py-4">{children}</div>
      </div>
    </div>
  );
}
