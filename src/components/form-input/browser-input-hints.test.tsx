// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { FormCheckbox, FormInput, FormTextarea } from './form-input';
import { RadioOption } from '../radio-option/radio-option';

afterEach(cleanup);

it('disables browser suggestions on text, multiline, date and time inputs', () => {
  render(
    <>
      <FormInput aria-label="ФИО" autoComplete="on" spellCheck />
      <FormTextarea aria-label="Диагноз" autoComplete="on" spellCheck />
      <FormInput type="date" aria-label="Дата" autoComplete="on" spellCheck />
      <FormInput type="time" aria-label="Время" autoComplete="on" spellCheck />
      <FormCheckbox aria-label="Флажок" />
      <RadioOption name="choice" checked={false} onChange={() => undefined}>
        Выбор
      </RadioOption>
    </>,
  );

  for (const control of ['ФИО', 'Диагноз', 'Дата', 'Время', 'Флажок', 'Выбор']) {
    const field = screen.getByLabelText(control);
    expect(field.getAttribute('autocomplete')).toBe('off');
    expect(field.getAttribute('autocorrect')).toBe('off');
    expect(field.getAttribute('autocapitalize')).toBe('off');
    expect(field.getAttribute('spellcheck')).toBe('false');
  }
});
