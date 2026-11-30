// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { IndividualSelectionRecipientModal } from './individual-selection-recipient-modal';

vi.mock('../modal/modal', () => ({
  default: ({ title, children }: PropsWithChildren<{ title: string }>) => (
    <section role="dialog" aria-label={title}>
      {children}
    </section>
  ),
}));
vi.mock('../../storage/repositories/departments', () => ({
  loadDepartments: vi.fn(async () => []),
}));

afterEach(cleanup);

it('hides other sections until a recipient is selected', () => {
  const props = {
    onRecipientChange: vi.fn(),
    onOpenRecipients: vi.fn(),
    onSelectRecipient: vi.fn(),
    onClose: vi.fn(),
    topContent: <fieldset aria-label="Медицинская организация" />,
    children: <fieldset aria-label="Данные медицинского обследования реципиента" />,
  };
  const { rerender } = render(<IndividualSelectionRecipientModal values={{}} {...props} />);
  const dialog = within(screen.getByRole('dialog', { name: 'Данные реципиента' }));
  expect(dialog.getByRole('status').textContent).toContain('Выберите реципиента');
  expect(dialog.queryByRole('group', { name: 'Медицинская организация' })).toBeNull();
  expect(
    dialog.queryByRole('group', { name: 'Данные медицинского обследования реципиента' }),
  ).toBeNull();

  rerender(
    <IndividualSelectionRecipientModal
      values={{ recipientId: '7', recipientName: 'Иванов' }}
      {...props}
    />,
  );
  expect(dialog.queryByRole('status')).toBeNull();
  expect(dialog.getByRole('group', { name: 'Медицинская организация' })).toBeTruthy();
  expect(
    dialog.getByRole('group', { name: 'Данные медицинского обследования реципиента' }),
  ).toBeTruthy();
});
