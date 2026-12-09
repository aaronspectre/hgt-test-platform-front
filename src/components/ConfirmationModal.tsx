import type { FC, ReactNode } from 'react';
import { Modal, Spinner } from './ui';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: ReactNode;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  /** 'danger' for actions that cannot be undone */
  tone?: 'default' | 'danger';
}

export const ConfirmationModal: FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'OK',
  cancelText = 'Cancel',
  isLoading = false,
  tone = 'default',
}) => (
  <Modal
    isOpen={isOpen}
    onClose={isLoading ? undefined : onClose}
    title={title}
    footer={
      <>
        <button type="button" onClick={onClose} disabled={isLoading} className="btn btn-outline">
          {cancelText}
        </button>
        <button type="button" onClick={onConfirm} disabled={isLoading}
          className={`btn ${tone === 'danger' ? 'btn-danger-solid' : 'btn-brand'}`}>
          {isLoading && <Spinner className="h-4 w-4" />}
          {confirmText}
        </button>
      </>
    }
  >
    <div className="text-sm leading-relaxed text-ink-2">{message}</div>
  </Modal>
);
