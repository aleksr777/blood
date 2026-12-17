export const revealEasing = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

export const startRevealTransition = (
  root: HTMLDivElement,
  { next, open, duration }: { next: number; open: boolean; duration: number },
  finish: () => void,
) => {
  if (
    typeof CSS === 'undefined' ||
    typeof CSS.supports !== 'function' ||
    !CSS.supports('transition', 'height 180ms ease')
  ) {
    return null;
  }

  // Commit the starting height before setting the transition's destination.
  root.style.transition = 'none';
  root.getBoundingClientRect();
  const timing = `${duration}ms ${revealEasing}`;
  root.style.transition = `height ${timing}, opacity ${timing}`;
  root.style.height = `${next}px`;
  root.style.opacity = String(Number(open));

  // A timer also completes transitions that do not dispatch transitionend.
  const timer = window.setTimeout(finish, duration + 50);
  return () => {
    window.clearTimeout(timer);
    root.style.transition = '';
  };
};
