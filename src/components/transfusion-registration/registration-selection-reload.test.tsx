// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { listProtocolRecords } from '../../storage/repositories/recipients';
import { RegistrationTransfusionsModal } from './registration-transfusions-modal';

vi.mock('../../storage/repositories/recipients', () => ({ listProtocolRecords: vi.fn() }));
vi.mock('../modal/modal', () => ({
  default: ({ children }: { children: ReactNode }) => <section>{children}</section>,
}));
beforeEach(() => window.sessionStorage.clear());
afterEach(cleanup);

it('retains the selected protocols when the open table window is reloaded', async () => {
  vi.mocked(listProtocolRecords).mockResolvedValue([
    { id: 8, recipientId: 1, createdAt: 1, updatedAt: 1, values: { componentName: 'Эритроциты' } },
  ]);
  const props = { recipientId: 1, values: {}, onApply: vi.fn(), onClose: vi.fn() };
  const first = render(<RegistrationTransfusionsModal {...props} />);
  const checkbox = () => screen.getByRole('checkbox') as HTMLInputElement;
  await waitFor(() => expect(checkbox()).toBeTruthy());
  fireEvent.click(checkbox());
  expect(checkbox().checked).toBe(true);
  first.unmount();
  render(<RegistrationTransfusionsModal {...props} />);
  await waitFor(() => expect(checkbox().checked).toBe(true));
  fireEvent.click(screen.getByRole('button', { name: 'Отмена' }));
  expect(window.sessionStorage.getItem('blood:ui:registration:table-selection:1')).toBeNull();
});
