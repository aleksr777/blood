// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { RecipientHistoryPanel } from './recipient-history-panel';
import { props, record } from './recipient-history-panel.fixture';

afterEach(cleanup);

const listedIds = () =>
  Array.from(screen.getByRole('list', { name: 'Сохранённые бланки' }).children, (row) =>
    Number(row.getAttribute('data-record-id')),
  );

it('orders protocols by each transfusion date and time, including the time on the same day', () => {
  const handlers = props();
  handlers.records = [
    {
      ...record,
      id: 2,
      values: { ...record.values, transfusionDate: '2026-10-29', startTime: '23:30' },
      updatedAt: 900,
    },
    { ...record, id: 4, values: { ...record.values, transfusionDate: '' }, updatedAt: 999 },
    {
      ...record,
      id: 1,
      values: { ...record.values, transfusionDate: '2026-10-30', startTime: '09:15' },
      updatedAt: 800,
    },
    {
      ...record,
      id: 5,
      values: { ...record.values, transfusionDate: '2026-10-30', startTime: '', endTime: '' },
      updatedAt: 950,
    },
    {
      ...record,
      id: 3,
      values: { ...record.values, transfusionDate: '2026-10-30', startTime: '18:00' },
      updatedAt: 700,
    },
  ];
  render(<RecipientHistoryPanel {...handlers} />);
  fireEvent.click(screen.getByRole('button', { name: /^Протоколы трансфузии/ }));
  expect(listedIds()).toEqual([3, 1, 5, 2, 4]);
  const rows = screen.getAllByRole('listitem');
  expect(within(rows[0]).getByText('30.10.2026 18:00')).toBeDefined();
  expect(within(rows[1]).getByText('30.10.2026 09:15')).toBeDefined();
  expect(within(rows[2]).getByText('30.10.2026 Время не указано')).toBeDefined();
  expect(within(rows[4]).getByText('Дата и время трансфузии не указаны')).toBeDefined();
});

it.each([
  ['Листы регистрации трансфузий', 'registrationRecords'],
  ['Заявки в трансфузиологический кабинет', 'componentRequestRecords'],
  ['Направления на индивидуальный подбор', 'individualSelectionDirectionRecords'],
] as const)('orders %s by the last save time and shows it on every row', (label, category) => {
  const handlers = props();
  const withSaveTimes = <T extends { id: number; createdAt: number; updatedAt: number }>(
    base: T,
  ): T[] => [
    {
      ...base,
      id: 1,
      createdAt: new Date(2026, 9, 30, 8, 0).getTime(),
      updatedAt: new Date(2026, 9, 30, 9, 0).getTime(),
    },
    {
      ...base,
      id: 2,
      createdAt: new Date(2026, 9, 30, 8, 0).getTime(),
      updatedAt: new Date(2026, 9, 30, 18, 15).getTime(),
    },
    { ...base, id: 3, createdAt: new Date(2026, 9, 29, 23, 40).getTime(), updatedAt: 0 },
  ];
  if (category === 'registrationRecords') {
    handlers.registrationRecords = withSaveTimes(handlers.registrationRecords[0]);
  } else {
    handlers[category] = withSaveTimes(handlers[category][0]);
  }
  render(<RecipientHistoryPanel {...handlers} />);
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}`) }));
  expect(listedIds()).toEqual([2, 1, 3]);
  expect(
    screen.getAllByRole('listitem').map((row) => within(row).getByRole('time').textContent),
  ).toEqual(['30.10.2026 18:15', '30.10.2026 09:00', '29.10.2026 23:40']);
});
