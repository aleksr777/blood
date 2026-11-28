// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ObstetricCountField } from './obstetric-count-field';
import { obstetricCountForm } from './obstetric-count-forms';

afterEach(cleanup);

it.each([
  ['recipientPregnanciesCount', '1', 'беременность'],
  ['recipientPregnanciesCount', '2', 'беременности'],
  ['recipientPregnanciesCount', '5', 'беременностей'],
  ['recipientPregnanciesCount', '11', 'беременностей'],
  ['recipientPregnanciesCount', '21', 'беременность'],
  ['recipientPregnanciesCount', '22', 'беременности'],
  ['recipientBirthsCount', '1', 'роды'],
  ['recipientBirthsCount', '2', 'родов'],
  ['recipientBirthsCount', '11', 'родов'],
  ['recipientSpontaneousAbortionsCount', '1', 'самопроизвольный аборт'],
  ['recipientSpontaneousAbortionsCount', '3', 'самопроизвольных аборта'],
  ['recipientSpontaneousAbortionsCount', '5', 'самопроизвольных абортов'],
  ['recipientSpontaneousAbortionsCount', '14', 'самопроизвольных абортов'],
  ['recipientSpontaneousAbortionsCount', '24', 'самопроизвольных аборта'],
])('uses the correct form for %s = %s', (name, value, expected) => {
  expect(obstetricCountForm(name, value)).toBe(expected);
});

it('shows the unit beside an entered count and hides it when the count is cleared', () => {
  const field = (value: string) => (
    <ObstetricCountField
      name="recipientPregnanciesCount"
      label="Количество беременностей"
      value={value}
      maximum={99}
      onChange={vi.fn()}
    />
  );
  const { rerender } = render(field(''));
  expect(screen.queryByText('беременность')).toBeNull();
  rerender(field('1'));
  expect(screen.getByText('беременность')).toBeTruthy();
  expect(screen.getByRole('radio', { name: 'Было:' })).toBeTruthy();
  expect(screen.getByRole('spinbutton', { name: 'Было: Количество беременностей' })).toBeTruthy();
  rerender(field('0'));
  expect(screen.queryByText('беременность')).toBeNull();
});
