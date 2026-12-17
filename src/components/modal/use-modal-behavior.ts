import { useEffect, useId, useRef, useState } from 'react';
import { addOpenDialog, removeOpenDialog } from './modal-scroll-lock';
import { bindModalScrollGuards } from './modal-scroll-guards';

const CLOSE_DURATION_MS = 160;

export const useModalBehavior = (onClose: () => void, dismissible: boolean) => {
  const ref = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<number | null>(null);
  const openFrame = useRef<number | null>(null);
  const closing = useRef(false);
  const label = useId();
  const [state, setState] = useState<'opening' | 'open' | 'closing'>('opening');

  const requestClose = () => {
    if (!dismissible || closing.current) return;
    closing.current = true;
    setState('closing');
    closeTimer.current = window.setTimeout(onClose, CLOSE_DURATION_MS);
  };

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const priorFocus = document.activeElement as HTMLElement | null;
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    addOpenDialog(dialog);
    const unbindScrollGuards = bindModalScrollGuards(dialog);

    openFrame.current = window.requestAnimationFrame(() => {
      setState('open');
    });

    return () => {
      if (openFrame.current !== null) window.cancelAnimationFrame(openFrame.current);
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      unbindScrollGuards();
      removeOpenDialog(dialog);
      dialog.close();
      priorFocus?.focus({ preventScroll: true });
    };
  }, []);

  return { ref, label, state, requestClose };
};
