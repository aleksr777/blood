// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { FormCheckbox, FormInput, FormTextarea } from './form-input';
import { RadioOption } from '../radio-option/radio-option';

afterEach(cleanup);

it('disables browser suggestions on text, multiline, date and time inputs', () => {
  render(
    <>
      <FormInput aria-label="ФИО" autoComplete="on" />
      <FormTextarea aria-label="Диагноз" autoComplete="on" />
      <FormInput type="date" aria-label="Дата" autoComplete="on" />
      <FormInput type="time" aria-label="Время" autoComplete="on" />
      <FormCheckbox aria-label="Флажок" />
      <FormInput aria-label="Без проверки" spellCheck={false} />
      <RadioOption name="choice" checked={false} onChange={() => undefined}>
        Выбор
      </RadioOption>
    </>,
  );

  for (const control of ['ФИО', 'Диагноз', 'Дата', 'Время', 'Флажок', 'Выбор', 'Без проверки']) {
    const field = screen.getByLabelText(control);
    expect(field.getAttribute('autocomplete')).toBe('off');
    expect(field.getAttribute('autocorrect')).toBe('off');
    expect(field.getAttribute('autocapitalize')).toBe('off');
  }
  expect(screen.getByLabelText('ФИО').getAttribute('spellcheck')).toBe('false');
  expect(screen.getByLabelText('Диагноз').getAttribute('spellcheck')).toBe('false');
  expect(screen.getByLabelText('Без проверки').getAttribute('spellcheck')).toBe('false');
  expect(screen.getByLabelText('Дата').getAttribute('spellcheck')).toBe('false');
  expect(screen.getByLabelText('Время').getAttribute('spellcheck')).toBe('false');
});
