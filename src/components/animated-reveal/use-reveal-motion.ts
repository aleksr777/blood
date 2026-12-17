import { useLayoutEffect, useRef, type RefObject } from 'react';
import { revealEasing, startRevealTransition } from './reveal-transition';

export const useRevealMotion = (
  ref: RefObject<HTMLDivElement>,
  { open, present, contentKey }: { open: boolean; present: boolean; contentKey?: string | number },
  onHidden: () => void,
) => {
  const height = useRef(0);
  const hiddenRef = useRef(onHidden);
  hiddenRef.current = onHidden;

  useLayoutEffect(() => {
    const root = ref.current;
    const content = root?.firstElementChild as HTMLElement | null;
    if (!root || !content) return;
    root.inert = !open;
    if (!present) return;

    let cancelMotion: (() => void) | null = null;
    let target = -1;
    let active = true;
    const resize = () => {
      const next = open ? content.getBoundingClientRect().height : 0;
      if (Math.abs(next - target) < 0.5) return;
      target = next;
      const from =
        cancelMotion || (!open && root.style.height === 'auto')
          ? root.getBoundingClientRect().height
          : height.current;
      const opacity = Number.parseFloat(getComputedStyle(root).opacity) || 0;
      cancelMotion?.();
      cancelMotion = null;
      root.style.height = `${from}px`;
      root.style.opacity = String(opacity);
      root.style.overflow = 'hidden';
      const configuredDuration = Number.parseFloat(
        getComputedStyle(root).getPropertyValue('--reveal-duration'),
      );
      const duration = Number.isFinite(configuredDuration) ? configuredDuration : 180;
      const finish = () => {
        cancelMotion?.();
        cancelMotion = null;
        height.current = next;
        root.style.height = open ? 'auto' : '0px';
        root.style.opacity = open ? '1' : '0';
        root.style.overflow = open ? 'visible' : 'hidden';
        delete root.dataset.animating;
        if (!open) hiddenRef.current();
      };
      if (duration <= 0 || (Math.abs(from - next) < 0.5 && opacity === Number(open))) {
        finish();
        return;
      }
      root.dataset.animating = 'true';

      if (typeof root.animate === 'function') {
        let animation: Animation | null = null;
        try {
          animation = root.animate(
            [
              { height: `${from}px`, opacity },
              { height: `${next}px`, opacity: Number(open) },
            ],
            { duration, easing: revealEasing, fill: 'both' },
          );
          if (animation.finished && typeof animation.finished.then === 'function') {
            const current = animation;
            const cancel = () => current.cancel();
            cancelMotion = cancel;
            const complete = () => {
              if (active && cancelMotion === cancel) finish();
            };
            void animation.finished.then(complete, complete);
            return;
          }
          animation.cancel();
        } catch {
          animation?.cancel();
          // Older implementations may expose animate() without full Web Animations support.
        }
      }

      cancelMotion = startRevealTransition(root, { next, open, duration }, finish);
      if (!cancelMotion) finish();
    };
    resize();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(content);
    return () => {
      active = false;
      if (cancelMotion) {
        height.current = root.getBoundingClientRect().height;
        const opacity = getComputedStyle(root).opacity;
        cancelMotion();
        root.style.height = `${height.current}px`;
        root.style.opacity = opacity;
      }
      observer?.disconnect();
      delete root.dataset.animating;
    };
  }, [ref, open, present, contentKey]);
};
