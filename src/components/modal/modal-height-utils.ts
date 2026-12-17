export const parsePixels = (value: string) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const getAddedElements = (node: Node) => {
  if (!(node instanceof HTMLElement)) return [];
  if (node.closest('[data-animated-reveal]')) return [];

  // Fade the highest newly-added node only. Its descendants remain hidden with it
  // and participate in layout, so the modal can measure the final height first.
  return [node];
};
