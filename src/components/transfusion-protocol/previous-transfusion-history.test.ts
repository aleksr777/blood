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
});
