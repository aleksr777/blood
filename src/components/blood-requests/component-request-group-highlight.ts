import type { FocusEvent, MouseEvent } from 'react';

type Group = 'recipient' | 'component';

const groupAt = (table: HTMLTableElement, target: EventTarget | null): Group | null => {
  if (!(target instanceof Element)) return null;
  const cell = target.closest<HTMLElement>('[data-request-group]');
  if (!cell || !table.contains(cell)) return null;
  const group = cell.dataset.requestGroup;
  return group === 'recipient' || group === 'component' ? group : null;
};

const setGroup = (table: HTMLTableElement, attribute: string, group: Group | null) => {
  if (group) table.setAttribute(attribute, group);
  else table.removeAttribute(attribute);
};

export const highlightRequestGroup = (event: MouseEvent<HTMLTableElement>) => {
  setGroup(
    event.currentTarget,
    'data-request-hover-group',
    groupAt(event.currentTarget, event.target),
  );
};

export const clearRequestGroupHover = (event: MouseEvent<HTMLTableElement>) => {
  event.currentTarget.removeAttribute('data-request-hover-group');
};

export const focusRequestGroup = (event: FocusEvent<HTMLTableElement>) => {
  setGroup(
    event.currentTarget,
    'data-request-focus-group',
    groupAt(event.currentTarget, event.target),
  );
};

export const blurRequestGroup = (event: FocusEvent<HTMLTableElement>) => {
  setGroup(
    event.currentTarget,
    'data-request-focus-group',
    groupAt(event.currentTarget, event.relatedTarget),
  );
};
