// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { loadSavedOptions } from '../../storage/repositories/saved-options';
import { ComponentRequestQuantityFields } from './component-request-quantity-fields';
import { TransfusionIndicationField } from './transfusion-indication-field';
import { TRANSFUSION_INDICATIONS } from './component-request-447n';
import type { ComponentRequestDetailsValues } from './component-request-details-types';

afterEach(cleanup);

vi.mock('../../storage/repositories/saved-options', () => ({
  loadSavedOptions: vi.fn(async () => []),
  subscribeSavedOptions: () => () => undefined,
}));

it('allows a selected transfusion indication to be replaced using the custom first option', () => {
  const Field = () => {
    const [values, setValues] = useState<ComponentRequestDetailsValues>({
      requiredComponent: '',
      componentCode: '',
      quantity: '',
      estimatedVolumeMl: '',
      transfusionIndicationCode: '',
      individualSelectionRequired: '',
      individualSelectionCode: '',
      indicationValues: {},
    });
    return (
      <ComponentRequestQuantityFields
        group="erythrocytes"
        values={values}
        indications={TRANSFUSION_INDICATIONS}
        onChange={(next) => setValues((current) => ({ ...current, ...next }))}
      />
    );
  };
  render(<Field />);
  const input = screen.getByRole('textbox', {
    name: 'Код показания к трансфузии (графа 8)',
  }) as HTMLInputElement;
  const toggle = screen.getByRole('button', {
    name: 'Показать сохранённые варианты: Код показания к трансфузии (графа 8)',
  });
  fireEvent.click(toggle);
  const empty = screen.getByRole('button', {
    name: 'Свой вариант — очистить поле: Код показания к трансфузии (графа 8)',
  });
  expect(empty.textContent?.trim()).toBe('Свой вариант');
  expect(screen.queryByText('Выберите показание')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /^1\.1 —/ }));
  expect(input.value).toContain('1.1 —');
  expect(input.readOnly).toBe(true);
  fireEvent.click(toggle);
  fireEvent.click(empty);
  expect(input.value).toBe('');
  expect(input.readOnly).toBe(false);
  fireEvent.change(input, { target: { value: 'X-1 — Своё показание' } });
  expect(input.value).toBe('X-1 — Своё показание');
});

it('shows saved custom indications first with edit and delete actions', async () => {
  vi.mocked(loadSavedOptions).mockResolvedValueOnce([{ id: 1, value: 'X-1 — Своё показание' }]);
  const Field = () => {
    const [value, setValue] = useState('');
    return (
      <TransfusionIndicationField
        group="erythrocytes"
        indications={TRANSFUSION_INDICATIONS.filter(({ type }) => type === 'erythrocytes')}
        value={value}
        onChange={setValue}
      />
    );
  };
  render(<Field />);
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Показать сохранённые варианты: Код показания к трансфузии (графа 8)',
    }),
  );
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'X-1 — Своё показание' })).toBeTruthy(),
  );
  expect(screen.getByRole('button', { name: 'Изменить значение' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Удалить значение' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'X-1 — Своё показание' }));
  const input = screen.getByRole('textbox', {
    name: 'Код показания к трансфузии (графа 8)',
  }) as HTMLInputElement;
  expect(input.value).toBe('X-1 — Своё показание');
  expect(input.readOnly).toBe(true);
});
