import type { KeyboardEvent } from 'react';

type TemporalType = 'date' | 'time';

export const nextCaretPosition = (raw: string, caret: number, next: string) => {
  if (caret === raw.length) return next.length;
  const precedingDigits = raw.slice(0, caret).replace(/\D/g, '').length;
  if (precedingDigits === 0) return 0;
  const digitPositions = [...next.matchAll(/\d/g)];
  return (digitPositions[precedingDigits - 1]?.index ?? next.length - 1) + 1;
};

export const handleSeparatorKey = (
  event: KeyboardEvent<HTMLInputElement>,
  type: TemporalType,
  edit: (raw: string, caret: number) => void,
) => {
  const input = event.currentTarget;
  const caret = input.selectionStart;
  if (caret === null || caret !== input.selectionEnd) return;
  const separator = type === 'date' ? '.' : ':';
  if (event.key === 'Backspace' && caret >= 2 && input.value[caret - 1] === separator) {
    event.preventDefault();
    edit(`${input.value.slice(0, caret - 2)}${input.value.slice(caret)}`, caret - 2);
  }
  if (
    event.key === 'Delete' &&
    input.value[caret] === separator &&
    caret + 1 < input.value.length
  ) {
    event.preventDefault();
    edit(`${input.value.slice(0, caret)}${input.value.slice(caret + 2)}`, caret);
  }
};
