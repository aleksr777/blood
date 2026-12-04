import { expect, it } from 'vitest';
import type { ProtocolRecord } from '../../storage/repositories/recipients';
import { buildPreviousTransfusionHistory } from './previous-transfusion-history';

const record = (id: number, date: string, endTime: string): ProtocolRecord => ({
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
});

it('allows a previous transfusion only six hours after its end relative to the form time', () => {
  const records = [
    record(1, '2026-10-24', '23:30'),
    record(2, '2026-10-25', '06:00'),
    record(3, '2026-10-25', '07:00'),
  ];
  const before = buildPreviousTransfusionHistory(records, '2026-10-25T11:59');
  expect(before).toContain('Компонент 1');
  expect(before).not.toContain('Компонент 2');
  expect(before).not.toContain('Компонент 3');

  const atBoundary = buildPreviousTransfusionHistory(records, '2026-10-25T12:00');
  expect(atBoundary).toContain('Компонент 2');
  expect(atBoundary).not.toContain('Компонент 3');
  expect(buildPreviousTransfusionHistory(records, '2026-10-25T13:00')).toContain('Компонент 3');
});

it('uses system time without form date and end of day for a date-only direction', () => {
  const records = [record(1, '2026-10-25', '06:00'), record(2, '2026-10-25', '19:00')];
  const now = new Date(2026, 9, 25, 12);
  expect(
    buildPreviousTransfusionHistory(records, undefined, new Date(now.getTime() - 1)),
  ).not.toContain('Компонент 1');
  expect(buildPreviousTransfusionHistory(records, undefined, now)).toContain('Компонент 1');
  expect(buildPreviousTransfusionHistory(records, '2026-10-25', now)).not.toContain('Компонент 2');
  expect(buildPreviousTransfusionHistory(records, '2026-10-26', now)).toContain('Компонент 2');
});

it('treats an end time after midnight as the next day when the start was before midnight', () => {
  const overnight = record(1, '2026-10-25', '01:00');
  overnight.values.startTime = '23:00';
  expect(buildPreviousTransfusionHistory([overnight], '2026-10-25T12:00')).toBe('');
  expect(buildPreviousTransfusionHistory([overnight], '2026-10-26T06:59')).toBe('');
  expect(buildPreviousTransfusionHistory([overnight], '2026-10-26T07:00')).toContain('Компонент 1');
  expect(buildPreviousTransfusionHistory([overnight], '2026-10-26T07:00')).toBe(
    '25.10.2026 23:00–26.10.2026 01:00 — Компонент 1, 250 мл',
  );
});

it('shows distinct times for transfusions on the same day and filters each at its own boundary', () => {
  const first = record(1, '2026-12-01', '08:00');
  first.values.startTime = '07:15';
  const second = record(2, '2026-12-01', '10:00');
  second.values.startTime = '09:30';
  const records = [first, second];
  const firstLine = '01.12.2026 07:15–08:00 — Компонент 1, 250 мл';
  const secondLine = '01.12.2026 09:30–10:00 — Компонент 2, 250 мл';

  expect(buildPreviousTransfusionHistory(records, '2026-12-01T13:59')).toBe('');
  expect(buildPreviousTransfusionHistory(records, '2026-12-01T14:00')).toBe(firstLine);
  expect(buildPreviousTransfusionHistory(records, '2026-12-01T15:59')).toBe(firstLine);
  expect(buildPreviousTransfusionHistory(records, '2026-12-01T16:00')).toBe(
    `${secondLine}\n${firstLine}`,
  );
  expect(buildPreviousTransfusionHistory(records, '2026-11-30T23:59')).toBe('');
});

it('shows the available time without inventing a missing start or end time', () => {
  const onlyEnd = record(1, '2026-12-01', '10:20');
  const onlyStart = record(2, '2026-11-30', '');
  onlyStart.values.startTime = '09:10';
  expect(buildPreviousTransfusionHistory([onlyEnd], '2026-12-02T00:00')).toBe(
    '01.12.2026 10:20 — Компонент 1, 250 мл',
  );
  expect(buildPreviousTransfusionHistory([onlyStart], '2026-12-02T12:00')).toBe(
    '30.11.2026 09:10 — Компонент 2, 250 мл',
  );
});
