// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { database } from '../../storage/sqlite/database-client';
import { adoptCurrentRecipientFromValues } from '../../storage/repositories/current-recipient';
import { useProtocolWorkspace } from './use-protocol-workspace';

vi.mock('../../storage/sqlite/database-client', () => ({
  database: {
    loadProtocolDraft: vi.fn(),
    saveProtocolDraft: vi.fn(async () => undefined),
    listProtocolRecords: vi.fn(),
  },
}));

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

it('hides and restores accepted entries as the protocol time changes without losing manual history', async () => {
  const first = '24.10.2026 10:00 — Компонент 1, 250 мл';
  const later = '25.10.2026 06:00 — Компонент 2, 250 мл';
  const source = '25.10.2026 — Компонент 2, 250 мл\n24.10.2026 — Компонент 1, 250 мл';
  const recipient = { recipientId: '1', recipientName: 'Реципиент' };
  window.localStorage.clear();
  window.sessionStorage.clear();
  adoptCurrentRecipientFromValues(recipient);
  vi.mocked(database.loadProtocolDraft).mockResolvedValue({
    values: {
      ...recipient,
      transfusionDate: '2026-10-25',
      startTime: '11:59',
      previousTransfusionsStatus: 'had',
      previousTransfusionsAutoText: source,
      previousTransfusions: `${source}\n\nРучная запись`,
    },
    protocolRecordId: null,
    updatedAt: 0,
  });
  vi.mocked(database.listProtocolRecords).mockResolvedValue(
    [
      { id: 1, date: '2026-10-24', endTime: '10:00' },
      { id: 2, date: '2026-10-25', endTime: '06:00' },
    ].map(({ id, date, endTime }) => ({
      id,
      recipientId: 1,
      createdAt: 0,
      updatedAt: 0,
      values: {
        transfusionDate: date,
        endTime,
        componentName: `Компонент ${id}`,
        amountMl: '250',
        componentUnitNumber: String(id).padStart(14, '0'),
        expirationDate: '2027-01-01',
      },
    })),
  );

  const { result } = renderHook(useProtocolWorkspace);
  await waitFor(() =>
    expect(result.current.values.previousTransfusions).toBe(`${first}\n\nРучная запись`),
  );
  expect(result.current.values.previousTransfusionsAutoSourceText).toBe(source);
  expect(result.current.displayValues.previousTransfusions).toBe(`${first}\n\nРучная запись`);
  act(() => result.current.saveValues({ startTime: '12:00' }));
  await waitFor(() =>
    expect(result.current.values.previousTransfusions).toBe(`${later}\n${first}\n\nРучная запись`),
  );
  act(() => result.current.saveValues({ startTime: '11:59' }));
  await waitFor(() =>
    expect(result.current.values.previousTransfusions).toBe(`${first}\n\nРучная запись`),
  );
});
