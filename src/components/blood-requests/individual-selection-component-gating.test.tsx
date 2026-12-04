// @vitest-environment jsdom
import { useState, type ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ProtocolValues } from '../transfusion-protocol/protocol-types';
import { IndividualSelectionComponentModal } from './individual-selection-component-modal';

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

const DirectionHarness = () => {
  const [indicationValues, setIndicationValues] = useState<ProtocolValues>({});
  const [local, setLocal] = useState({
    requiredComponent: '',
    quantity: '',
    individualSelectionIndications: '',
  });
  return (
    <IndividualSelectionComponentModal
      {...local}
      indicationValues={indicationValues}
      onLocalChange={(changes) => setLocal((current) => ({ ...current, ...changes }))}
      onIndicationsChange={(changes) =>
        setIndicationValues((current) => ({ ...current, ...changes }))
      }
      onClose={() => undefined}
    />
  );
};

it('скрывает количество и показания в направлении до выбора группы и наименования', () => {
  render(<DirectionHarness />);
  const dependentFields = () => document.querySelector('fieldset[data-component-dependent]');
  expect(dependentFields()).toBeNull();
  expect(screen.queryByRole('spinbutton', { name: 'Количество доз' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Плазма' }));
  const name = screen.getByRole('textbox', {
    name: 'Наименование компонента донорской крови',
  });
  expect(dependentFields()).toBeNull();
  fireEvent.change(name, { target: { value: 'Свой компонент' } });
  expect(dependentFields()).toBeTruthy();
  const quantity = screen.getByRole('spinbutton', { name: 'Количество доз' }) as HTMLInputElement;
  expect(
    screen.getByRole('textbox', { name: 'Показания для индивидуального подбора' }),
  ).toBeTruthy();
  fireEvent.change(quantity, { target: { value: '2' } });
  fireEvent.change(name, { target: { value: '   ' } });
  expect(dependentFields()).toBeNull();
  fireEvent.change(name, { target: { value: 'Свой компонент' } });
  expect(
    (screen.getByRole('spinbutton', { name: 'Количество доз' }) as HTMLInputElement).value,
  ).toBe('2');
});
