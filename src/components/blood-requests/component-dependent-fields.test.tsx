// @vitest-environment jsdom
import { useState, type ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ComponentRequestDetailsModal } from './component-request-details-modal';
import type { ComponentRequestDetailsValues } from './component-request-details-types';

vi.mock('../modal/modal', () => ({
  default: ({ title, children }: { title: string; children: ReactNode }) => (
    <section role="dialog" aria-label={title}>
      {children}
    </section>
  ),
}));
vi.mock('../../storage/repositories/saved-options', () => ({
  loadSavedOptions: vi.fn(async () => []),
  subscribeSavedOptions: () => () => undefined,
  rememberSavedOption: vi.fn(async () => []),
}));
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const dependentFields = () => document.querySelector('fieldset[data-component-dependent]');

const emptyDetails: ComponentRequestDetailsValues = {
  requiredComponent: '',
  componentCode: '',
  quantity: '',
  estimatedVolumeMl: '',
  transfusionIndicationCode: '',
  individualSelectionRequired: '',
  individualSelectionCode: '',
  indicationValues: {},
};

const RequestHarness = () => {
  const [values, setValues] = useState(emptyDetails);
  return (
    <ComponentRequestDetailsModal
      values={values}
      onChange={(changes) => setValues((current) => ({ ...current, ...changes }))}
      onIndicationsChange={(changes) =>
        setValues((current) => ({
          ...current,
          indicationValues: { ...current.indicationValues, ...changes },
        }))
      }
      onClose={() => undefined}
    />
  );
};

it('показывает поля заявки при ручном вводе в графу 6 и скрывает их при пустом поле', () => {
  render(<RequestHarness />);
  expect(screen.getByRole('dialog', { name: 'Компонент крови и показания' })).toBeTruthy();
  expect(dependentFields()).toBeNull();
  expect(screen.queryByRole('spinbutton', { name: 'Количество, единиц (графа 7)' })).toBeNull();
  expect(screen.queryByText(/Коды показаний приведены/)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Эритроциты' }));
  const name = screen.getByRole('textbox', {
    name: 'Идентификационный код (графа 6)',
  });
  expect(dependentFields()).toBeNull();
  fireEvent.change(name, { target: { value: '   ' } });
  expect(dependentFields()).toBeNull();
  fireEvent.change(name, { target: { value: 'Свой компонент' } });
  expect(dependentFields()).toBeTruthy();
  const quantity = screen.getByRole('spinbutton', {
    name: 'Количество, единиц (графа 7)',
  }) as HTMLInputElement;
  expect(screen.getByText(/Коды показаний приведены/)).toBeTruthy();
  const indicationSelect = screen.getByRole('textbox', {
    name: 'Код показания к трансфузии (графа 8)',
  });
  expect(indicationSelect).toBeTruthy();
  fireEvent.change(quantity, { target: { value: '2' } });
  fireEvent.change(name, { target: { value: '' } });
  expect(dependentFields()).toBeNull();
  fireEvent.change(name, { target: { value: 'МОЙ-1. Свой компонент' } });
  expect(dependentFields()).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', {
      name: 'Показать сохранённые варианты: Идентификационный код (графа 6)',
    }),
  );
  fireEvent.click(
    screen.getByRole('button', {
      name: 'ЭВ-Л. Эритроцитная взвесь лейкоредуцированная',
    }),
  );
  expect(dependentFields()).toBeTruthy();
  expect(
    (screen.getByRole('spinbutton', { name: 'Количество, единиц (графа 7)' }) as HTMLInputElement)
      .value,
  ).toBe('2');
});
