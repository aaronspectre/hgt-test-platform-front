import type { FC, ReactNode } from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../../i18n';

interface ModalProps {
  isOpen: boolean;
  /** Called on Escape, a click outside and the close button. Leave it out for a dialog that must be answered. */
  onClose?: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Buttons row at the bottom */
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** 'drawer' slides the panel in from the right edge instead of centring it */
  variant?: 'dialog' | 'drawer';
}

const WIDTH = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl' };

/** One dialog shell for the whole app: focus is trapped inside, Escape closes, the page behind does not scroll. */
export const Modal: FC<ModalProps> = ({ isOpen, onClose, title, children, footer, size = 'md', variant = 'dialog' }) => {
  const { t } = useI18n();
  const isDrawer = variant === 'drawer';

  return (
    <Dialog open={isOpen} onClose={onClose ?? (() => undefined)} className="relative z-[70]">
      <DialogBackdrop className="fixed inset-0 bg-charcoal-deep/60" />
      <div className={`fixed inset-0 flex ${isDrawer ? 'justify-end' : 'items-center justify-center overflow-y-auto p-4'}`}>
        <DialogPanel
          className={`flex w-full flex-col bg-surface text-ink shadow-pop ${WIDTH[size]} ${isDrawer
            ? 'h-full border-l border-line'
            : 'max-h-[calc(100vh-2rem)] rounded-overlay border border-line'}`}>
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
            <DialogTitle className="text-base font-semibold leading-snug">{title}</DialogTitle>
            {onClose && (
              <button type="button" onClick={onClose} aria-label={t('close')}
                className="-m-1.5 rounded-control p-1.5 text-ink-3 hover:bg-sunken hover:text-ink">
                <XMarkIcon className="h-5 w-5" />
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer && (
            <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3.5">{footer}</div>
          )}
        </DialogPanel>
      </div>
    </Dialog>
  );
};
