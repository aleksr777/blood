// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { FormInput } from './form-input';

afterEach(cleanup);

it.each([
  {
    type: 'date',
    digits: '12032026',
    expected: ['1', '12.', '12.0', '12.03.', '12.03.2', '12.03.20', '12.03.202', '12.03.2026'],
    saved: '2026-03-12',
  },
  {
    type: 'time',
    digits: '0935',
    expected: ['0', '09:', '09:3', '09:35'],
    saved: '09:35',
  },
] as const)(
  'inserts separators during manual $type input and supports deleting them',
  ({ type, digits, expected, saved }) => {
    const onValueChange = vi.fn();
    const Example = () => {
      const [value, setValue] = useState('');
      return (
        <FormInput
          type={type}
          aria-label="Значение"
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
        />
      );
    };
    render(<Example />);
    const input = screen.getByLabelText('Значение') as HTMLInputElement;
    fireEvent.focus(input);
    [...digits].forEach((digit, index) => {
      fireEvent.change(input, { target: { value: `${input.value}${digit}` } });
      expect(input.value).toBe(expected[index]);
    });
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(saved);
    fireEvent.change(input, { target: { value: '12' } });
    if (type === 'date') {
      input.setSelectionRange(3, 3);
      fireEvent.keyDown(input, { key: 'Backspace' });
      expect(input.value).toBe('1');
      fireEvent.change(input, { target: { value: '2026-03-12' } });
      expect(input.value).toBe('12.03.2026');
    } else {
      fireEvent.change(input, { target: { value: '12:34' } });
      input.setSelectionRange(2, 2);
      fireEvent.keyDown(input, { key: 'Delete' });
      expect(input.value).toBe('12:4');
    }
  },
);
