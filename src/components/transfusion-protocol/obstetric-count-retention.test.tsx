// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { profileFromValues } from '../../storage/sqlite/recipient-data';
import { formatObstetricHistory } from './obstetric-history';
import { RecipientHistoryFields } from './recipient-history-fields';
import { chooseCount, countInput, countRadio } from './obstetric-test-controls';
import type { ProtocolValues } from './protocol-types';

afterEach(cleanup);

const pregnancies = 'Количество беременностей';
const births = 'Количество родов';

const Harness = () => {
  const [values, setValues] = useState<ProtocolValues>({
    recipientSex: 'Женский',
    recipientPregnanciesCount: '3',
    recipientBirthsCount: '2',
  });
  const [open, setOpen] = useState(true);
  return (
    <>
      <button onClick={() => setOpen(!open)}>Переключить окно</button>
      {open && (
        <RecipientHistoryFields
          values={values}
          applyDefaults={false}
          showTransfusionHistory={false}
          onChange={(changes) => setValues((current) => ({ ...current, ...changes }))}
        />
      )}
      <output data-testid="profile">{JSON.stringify(profileFromValues(values))}</output>
      <output data-testid="print">{formatObstetricHistory(values)}</output>
    </>
  );
};

it('retains a count through radio switches, disabled dependent fields and reopening', () => {
  render(<Harness />);
  chooseCount(births, 'Не было');
  expect(countInput(births).value).toBe('2');
  expect(countInput(births).disabled).toBe(true);
  expect(screen.getByTestId('print').textContent).toContain('Родов не было');
  expect(screen.getByTestId('print').textContent).not.toContain('родов в анамнезе - 2');
  expect(screen.getByTestId('profile').textContent).toContain('"recipientBirthsCountQuantity":"2"');

  chooseCount(births, 'Не известно');
  expect(countInput(births).value).toBe('2');
  chooseCount(births, 'Было:');
  expect(countRadio(births, 'Было:').checked).toBe(true);
  expect(countInput(births).value).toBe('2');

  chooseCount(pregnancies, 'Не было');
  expect(countInput(pregnancies).value).toBe('3');
  expect(countInput(births).matches(':disabled')).toBe(true);
  chooseCount(pregnancies, 'Было:');
  expect(countInput(pregnancies).value).toBe('3');
  expect(countInput(births).value).toBe('2');

  fireEvent.click(screen.getByRole('button', { name: 'Переключить окно' }));
  fireEvent.click(screen.getByRole('button', { name: 'Переключить окно' }));
  expect(countInput(births).value).toBe('2');
});

it('clears the retained count when the user explicitly empties the input', () => {
  render(<Harness />);
  chooseCount(births, 'Не было');
  chooseCount(births, 'Было:');
  fireEvent.change(countInput(births), { target: { value: '' } });
  chooseCount(births, 'Не известно');
  chooseCount(births, 'Было:');
  expect(countInput(births).value).toBe('');
  expect(screen.getByTestId('profile').textContent).not.toContain('recipientBirthsCountQuantity');
});

it('keeps an out-of-range count remembered without applying it to the printed history', () => {
  render(<Harness />);
  fireEvent.change(countInput(pregnancies), { target: { value: '1' } });
  expect(countRadio(births, 'Не известно').checked).toBe(true);
  expect(countInput(births).value).toBe('2');
  chooseCount(births, 'Было:');
  expect(countInput(births).value).toBe('');
  expect(screen.getByTestId('print').textContent).not.toContain('родов в анамнезе - 2');
  fireEvent.change(countInput(births), { target: { value: '1' } });
  expect(screen.getByTestId('print').textContent).toContain('родов в анамнезе - 1');
});
