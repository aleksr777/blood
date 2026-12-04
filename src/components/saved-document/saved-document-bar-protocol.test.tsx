// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SavedDocumentBar } from './saved-document-bar';

afterEach(cleanup);

it.each(['view', 'edit'] as const)(
  'shows the protocol transfusion date and time instead of save time in %s mode',
  (mode) => {
    const document = {
      mode,
      record: {
        id: 42,
        recipientId: 7,
        updatedAt: new Date(2026, 9, 30, 21, 45).getTime(),
      },
      hasChanges: false,
      edit: vi.fn(),
      cancel: vi.fn(),
      close: vi.fn(),
    };
    const { rerender } = render(
      <SavedDocumentBar
        document={document}
        title="Протокол трансфузии"
        transfusionValues={{ transfusionDate: '2026-10-29', startTime: '08:30', endTime: '09:00' }}
      />,
    );
    expect(screen.getByText('29.10.2026 08:30').getAttribute('datetime')).toBe('2026-10-29T08:30');
    expect(screen.getByText('Трансфузия:')).toBeDefined();
    expect(screen.queryByText(/Сохранено:|30\.10\.2026 21:45/)).toBeNull();

    rerender(
      <SavedDocumentBar
        document={document}
        title="Протокол трансфузии"
        transfusionValues={{ transfusionDate: '2026-10-29', startTime: '', endTime: '09:00' }}
      />,
    );
    expect(screen.getByText('29.10.2026 09:00')).toBeDefined();
  },
);

it('does not replace missing protocol transfusion data with the save time', () => {
  const document = {
    mode: 'view' as const,
    record: { id: 42, recipientId: 7, updatedAt: new Date(2026, 9, 30, 21, 45).getTime() },
    hasChanges: false,
    edit: vi.fn(),
    cancel: vi.fn(),
    close: vi.fn(),
  };
  render(<SavedDocumentBar document={document} title="Протокол" transfusionValues={{}} />);
  expect(screen.getByText('Дата и время трансфузии не указаны')).toBeDefined();
  expect(screen.queryByText('30.10.2026 21:45')).toBeNull();
});
