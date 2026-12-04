// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SavedDocumentBar } from './saved-document-bar';

afterEach(cleanup);

it.each(['view', 'edit'] as const)('returns from %s without discarding edits', (mode) => {
  const document = {
    mode,
    record: { id: 42, recipientId: 7 },
    hasChanges: false,
    edit: vi.fn(),
    cancel: vi.fn(),
    close: vi.fn(),
  };
  const onReturnToList = vi.fn();
  render(
    <SavedDocumentBar
      document={document}
      title="Протокол трансфузии"
      onReturnToList={onReturnToList}
    />,
  );
  const button = screen.getByRole('button', { name: 'К списку бланков' });
  expect(button.classList.contains('ui-compact-button')).toBe(true);
  fireEvent.click(button);
  expect(onReturnToList).toHaveBeenCalledOnce();
  expect(document.close).not.toHaveBeenCalled();
  expect(document.cancel).not.toHaveBeenCalled();
  expect(document.edit).not.toHaveBeenCalled();
});

it.each(['view', 'edit'] as const)(
  'offers the same new-form navigation in %s without cancelling the saved document',
  (mode) => {
    const document = {
      mode,
      record: { id: 42, recipientId: 7 },
      hasChanges: mode === 'edit',
      edit: vi.fn(),
      cancel: vi.fn(),
      close: vi.fn(),
    };
    render(<SavedDocumentBar document={document} title="Протокол трансфузии" />);
    const button = screen.getByRole('button', { name: 'К созданию нового бланка' });
    expect(button.querySelector('[aria-hidden="true"]')?.textContent).toBe('←');
    fireEvent.click(button);
    expect(document.close).toHaveBeenCalledOnce();
    expect(document.cancel).not.toHaveBeenCalled();
    expect(document.edit).not.toHaveBeenCalled();
  },
);

it.each(['view', 'edit'] as const)(
  'shows the last save time in the %s bar and updates it after saving again',
  (mode) => {
    const createdAt = new Date(2026, 9, 29, 12, 0).getTime();
    const updatedAt = new Date(2026, 9, 30, 21, 45).getTime();
    const document = {
      mode,
      record: { id: 42, recipientId: 7, createdAt, updatedAt },
      hasChanges: false,
      edit: vi.fn(),
      cancel: vi.fn(),
      close: vi.fn(),
    };
    const { rerender } = render(
      <SavedDocumentBar document={document} title="Лист регистрации трансфузий" />,
    );
    const savedTime = screen.getByText('30.10.2026 21:45');
    expect(savedTime.getAttribute('datetime')).toBe('2026-10-30T21:45');
    expect(screen.getByText('Сохранено:')).toBeDefined();

    rerender(
      <SavedDocumentBar
        document={{ ...document, record: { ...document.record, updatedAt: 0 } }}
        title="Лист регистрации трансфузий"
      />,
    );
    expect(screen.getByText('29.10.2026 12:00')).toBeDefined();
  },
);

it('explains when a legacy saved document has no known save time and hides the bar for a draft', () => {
  const document = {
    mode: 'view' as const,
    record: { id: 42, recipientId: 7 },
    hasChanges: false,
    edit: vi.fn(),
    cancel: vi.fn(),
    close: vi.fn(),
  };
  const { rerender } = render(<SavedDocumentBar document={document} title="Заявка" />);
  expect(screen.getByText('Дата сохранения не указана')).toBeDefined();
  rerender(<SavedDocumentBar document={{ ...document, record: null }} title="Заявка" />);
  expect(screen.queryByText('Дата сохранения не указана')).toBeNull();
});
