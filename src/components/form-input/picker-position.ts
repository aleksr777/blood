export const getPickerPosition = (anchor: HTMLElement, width: number, height: number) => {
  const bounds = anchor.getBoundingClientRect();
  const dialog = anchor.closest('[data-modal-scroll-viewport], dialog')?.getBoundingClientRect();
  const topEdge = Math.max(0, dialog?.top ?? 0) + 8;
  const bottomEdge = Math.min(window.innerHeight, dialog?.bottom ?? window.innerHeight) - 8;
  const visibleHeight = Math.max(0, Math.min(height, bottomEdge - topEdge));
  const spaceBelow = bottomEdge - bounds.bottom;
  const spaceAbove = bounds.top - topEdge;
  const above = spaceBelow < visibleHeight && spaceAbove > spaceBelow;
  const top = above
    ? Math.max(topEdge, bounds.top - visibleHeight - 4)
    : Math.min(bottomEdge - visibleHeight, bounds.bottom + 4);
  const left = Math.max(8, Math.min(bounds.left, window.innerWidth - width - 8));
  const popupTop = Math.max(topEdge, top);
  return { top: popupTop, left, maxHeight: Math.max(0, bottomEdge - popupTop) };
};
