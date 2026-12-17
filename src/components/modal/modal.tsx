import {
  createContext,
  useContext,
  useRef,
  type ComponentPropsWithoutRef,
  type PropsWithChildren,
} from 'react';
import { createPortal } from 'react-dom';
import ui from '../../styles/ui';
import styles from './modal.module.css';
import { useModalAutoHeight } from './use-modal-auto-height';
import { useModalBehavior } from './use-modal-behavior';

const ModalCloseContext = createContext<(() => void) | null>(null);

export const ModalDismissButton = ({ onClick, ...props }: ComponentPropsWithoutRef<'button'>) => {
  const requestClose = useContext(ModalCloseContext);
  return (
    <button
      type="button"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) requestClose?.();
      }}
    />
  );
};

const Modal = ({
  title,
  onClose,
  children,
  className = '',
  dismissible = true,
}: PropsWithChildren<{
  title: string;
  onClose: () => void;
  className?: string;
  dismissible?: boolean;
}>) => {
  const { ref, label, state, requestClose } = useModalBehavior(onClose, dismissible);
  const contentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  useModalAutoHeight(ref, contentRef, { headerRef, footerRef });

  return createPortal(
    <dialog
      ref={ref}
      tabIndex={-1}
      className={[styles.modal, className].filter(Boolean).join(' ')}
      data-state={state}
      aria-labelledby={label}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
    >
      <ModalCloseContext.Provider value={requestClose}>
        <div ref={headerRef} className={styles.header}>
          {dismissible && (
            <button
              type="button"
              className={styles.close}
              aria-label="Close modal"
              onClick={requestClose}
            >
              ×
            </button>
          )}
          <h2 className={styles.title} id={label}>
            {title}
          </h2>
        </div>
        <div className={styles.viewport} data-modal-scroll-viewport>
          <div ref={contentRef} className={styles.content}>
            {children}
          </div>
        </div>
        {dismissible && (
          <div ref={footerRef} className={styles.footer}>
            <button type="button" className={ui.primaryButton} onClick={requestClose}>
              Готово
            </button>
          </div>
        )}
      </ModalCloseContext.Provider>
    </dialog>,
    document.body,
  );
};

export default Modal;
