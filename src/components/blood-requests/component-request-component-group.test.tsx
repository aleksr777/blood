// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ComponentRequestForm } from './component-request-form';
import { request } from './component-request-form.fixture';

afterEach(cleanup);

it('подсвечивает графы 1–5 и 6–10 с заголовками и номерами как два подраздела', () => {
  const onEdit = vi.fn();
  render(
    <ComponentRequestForm values={request} examination={{}} readOnly={false} onEdit={onEdit} />,
  );
  const table = screen.getByRole('table', { name: 'Графы 1–12 заявки' });
  const rows = [
    table.querySelectorAll('thead tr:nth-child(2) th'),
    table.querySelectorAll('thead tr:nth-child(3) th'),
    table.querySelectorAll('tbody tr td'),
  ];
  for (const [start, end, section] of [
    [0, 5, 'recipient'],
    [5, 10, 'component'],
  ] as const) {
    for (const row of rows) {
      for (let index = start; index < end; index++) {
        const cell = row[index];
        expect(cell.getAttribute('data-cell-group')).toBe(section);
        expect(cell.getAttribute('role')).toBe('button');
        fireEvent.click(cell);
        expect(onEdit).toHaveBeenLastCalledWith(section);
      }
    }
  }
  for (const row of rows) {
    for (let index = 10; index < 12; index++) {
      expect(row[index].getAttribute('role')).toBeNull();
    }
  }
  onEdit.mockClear();
  fireEvent.keyDown(rows[1][6], { key: 'Enter' });
  expect(onEdit).toHaveBeenCalledWith('component');
  fireEvent.keyDown(rows[0][3], { key: ' ' });
  expect(onEdit).toHaveBeenCalledWith('recipient');
});

it('подсвечивает подраздел целиком без поддержки CSS :has()', () => {
  render(
    <ComponentRequestForm values={request} examination={{}} readOnly={false} onEdit={vi.fn()} />,
  );
  const table = screen.getByRole('table', { name: 'Графы 1–12 заявки' });
  const header = table.querySelectorAll('thead tr:nth-child(2) th');
  const numbers = table.querySelectorAll('thead tr:nth-child(3) th');
  const values = table.querySelectorAll('tbody td');

  const highlighted = () => Array.from(table.querySelectorAll('[data-group-highlight]'));
  const expectGroup = (group: string) =>
    expect(highlighted()).toEqual(
      Array.from(table.querySelectorAll('[data-cell-group="' + group + '"]')),
    );

  fireEvent.focus(numbers[3]);
  expectGroup('recipient');
  for (const cell of [header[5], numbers[9], values[6]]) {
    fireEvent.mouseOver(cell);
    expectGroup('component');
  }
  fireEvent.mouseOver(header[1]);
  expectGroup('recipient');
  fireEvent.focus(values[7]);
  expectGroup('component');
  fireEvent.mouseMove(header[1]);
  expectGroup('recipient');
  fireEvent.mouseOver(header[10]);
  expect(highlighted()).toEqual([]);
  fireEvent.mouseOver(header[5]);
  fireEvent.mouseLeave(table.closest('[data-document-paper]')!);
  expect(highlighted()).toEqual([]);
  fireEvent.focus(numbers[3]);
  fireEvent.blur(numbers[3]);
  expect(highlighted()).toEqual([]);
});

it('в просмотре заголовки, номера и значения не редактируются', () => {
  const onEdit = vi.fn();
  render(<ComponentRequestForm values={request} examination={{}} readOnly onEdit={onEdit} />);
  const table = screen.getByRole('table', { name: 'Графы 1–12 заявки' });
  const cells = table.querySelectorAll(
    'thead tr:nth-child(2) th, thead tr:nth-child(3) th, tbody td',
  );
  for (const cell of cells) {
    fireEvent.click(cell);
    fireEvent.keyDown(cell, { key: 'Enter' });
    fireEvent.mouseOver(cell);
    expect(cell.getAttribute('role')).toBeNull();
  }
  expect(table.querySelector('[data-group-highlight]')).toBeNull();
  expect(onEdit).not.toHaveBeenCalled();
});
