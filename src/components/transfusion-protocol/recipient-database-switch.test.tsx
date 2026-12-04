// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  adoptCurrentRecipientFromValues,
  readCurrentRecipient,
  switchCurrentRecipient,
} from '../../storage/repositories/current-recipient';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import { RecipientDatabaseModal } from './recipient-database-modal';

const database = vi.hoisted(() => ({
  getRecipientById: vi.fn(),
  searchRecipients: vi.fn(),
  loadProtocolDraft: vi.fn(),
  saveProtocolDraft: vi.fn(async () => undefined),
  loadRegistrationDraft: vi.fn(),
  saveRegistrationDraft: vi.fn(async () => undefined),
}));
vi.mock('../../storage/sqlite/database-client', () => ({
  database: {
    getRecipientById: database.getRecipientById,
    searchRecipients: database.searchRecipients,
    loadProtocolDraft: database.loadProtocolDraft,
    saveProtocolDraft: database.saveProtocolDraft,
    loadRegistrationDraft: database.loadRegistrationDraft,
    saveRegistrationDraft: database.saveRegistrationDraft,
    listProtocolRecords: async () => [],
    listRegistrationRecords: async () => [],
    listBloodRequestRecords: async () => [],
  },
}));
vi.mock('../modal/modal', () => ({
  default: ({ children }: PropsWithChildren) => (
    <section role="dialog" aria-label="Реципиенты">
      {children}
    </section>
  ),
}));
vi.mock('./recipient-database-dialogs', () => ({ RecipientDatabaseDialogs: () => null }));
vi.mock('./recipient-history-panel', () => ({ RecipientHistoryPanel: () => null }));

const recipient = (id: number): RecipientRecord => ({
  id,
  fullName: `Пациент ${id}`,
  profile: {},
  protocolCount: 0,
  registrationCount: 0,
  individualSelectionDirectionCount: 0,
  componentRequestCount: 0,
});

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  adoptCurrentRecipientFromValues({ recipientId: '1', recipientName: 'Пациент 1' });
  database.getRecipientById.mockResolvedValue(recipient(1));
  database.searchRecipients.mockResolvedValue([recipient(1), recipient(2)]);
  database.loadProtocolDraft.mockResolvedValue({
    values: { recipientId: '1', recipientName: 'Пациент 1', componentUnitNumber: '123456' },
    protocolRecordId: null,
    updatedAt: 1,
  });
  database.loadRegistrationDraft.mockResolvedValue({
    values: {},
    registrationRecordId: null,
    updatedAt: 1,
  });
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 0);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('switches recipients without closing the list and updates its current marker', async () => {
  const onClose = vi.fn();
  const onUseRecipient = vi.fn(async (chosen: RecipientRecord) => {
    await switchCurrentRecipient(chosen);
    return true;
  });
  render(<RecipientDatabaseModal onClose={onClose} onUseRecipient={onUseRecipient} />);

  fireEvent.click(await screen.findByRole('button', { name: /Пациент 2.*Протоколов/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Выбрать' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Отменить выбор' })).toBeTruthy());
  expect(onUseRecipient).toHaveBeenCalledWith(expect.objectContaining({ id: 2 }));
  expect(readCurrentRecipient()?.id).toBe(2);
  expect(onClose).not.toHaveBeenCalled();
  expect(screen.getByRole('dialog', { name: 'Реципиенты' })).toBeTruthy();
  expect(window.localStorage.getItem('blood:recipient-protocol-draft:1')).toContain('123456');

  fireEvent.click(screen.getByRole('button', { name: /Пациент 1.*Протоколов/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Выбрать' }));
  await waitFor(() => expect(readCurrentRecipient()?.id).toBe(1));
  expect(screen.getByRole('button', { name: 'Отменить выбор' })).toBeTruthy();
  expect(onClose).not.toHaveBeenCalled();
});

it('keeps the existing recipient and list open when switching is rejected', async () => {
  const onClose = vi.fn();
  const onUseRecipient = vi.fn(async () => false);
  render(<RecipientDatabaseModal onClose={onClose} onUseRecipient={onUseRecipient} />);
  fireEvent.click(await screen.findByRole('button', { name: /Пациент 2.*Протоколов/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Выбрать' }));
  await waitFor(() => expect(onUseRecipient).toHaveBeenCalledOnce());
  await act(async () => undefined);
  expect(screen.getByRole('button', { name: 'Выбрать' })).toBeTruthy();
  expect(screen.getByRole('alert').textContent).toContain('Не удалось выбрать реципиента');
  expect(onClose).not.toHaveBeenCalled();
  expect(readCurrentRecipient()?.id).toBe(1);
});
