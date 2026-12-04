// @vitest-environment jsdom
import { useState, type ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ComponentRequestDetailsModal } from './component-request-details-modal';
import { IndividualSelectionComponentModal } from './individual-selection-component-modal';
import type { ProtocolValues } from '../transfusion-protocol/protocol-types';

vi.mock('../modal/modal', () => ({
  default: ({ children }: { children: ReactNode }) => <section>{children}</section>,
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

it('remembers the coded request component for each group', () => {
  const Request = () => {
    const [values, setValues] = useState({
      requiredComponent: 'Эритроцитная взвесь',
      componentCode: 'ЭВ-Л',
      quantity: '2',
      estimatedVolumeMl: '',
      transfusionIndicationCode: '',
      individualSelectionRequired: '',
      individualSelectionCode: '',
      indicationValues: { componentGroup: 'erythrocytes' } as ProtocolValues,
    });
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
  render(<Request />);
  fireEvent.click(screen.getByRole('button', { name: 'Плазма' }));
  const input = () =>
    screen.getByRole('textbox', { name: 'Идентификационный код (графа 6)' }) as HTMLInputElement;
  expect(input().value).toBe('');
  fireEvent.change(input(), { target: { value: 'Своя плазма' } });
  fireEvent.click(screen.getByRole('button', { name: 'Эритроциты' }));
  expect(input().value).toContain('ЭВ-Л');
  fireEvent.click(screen.getByRole('button', { name: 'Плазма' }));
  expect(input().value).toBe('Своя плазма');
});

it('remembers the direction component name for each group', () => {
  const Direction = () => {
    const [name, setName] = useState('Отмытые эритроциты');
    const [indicationValues, setIndicationValues] = useState<ProtocolValues>({
      componentGroup: 'erythrocytes',
    });
    return (
      <IndividualSelectionComponentModal
        requiredComponent={name}
        quantity="2"
        individualSelectionIndications=""
        indicationValues={indicationValues}
        onLocalChange={(changes) => setName(changes.requiredComponent)}
        onIndicationsChange={(changes) =>
          setIndicationValues((current) => ({ ...current, ...changes }))
        }
        onClose={() => undefined}
      />
    );
  };
  render(<Direction />);
  fireEvent.click(screen.getByRole('button', { name: 'Плазма' }));
  const input = () =>
    screen.getByRole('textbox', {
      name: 'Наименование компонента донорской крови',
    }) as HTMLInputElement;
  expect(input().value).toBe('');
  fireEvent.change(input(), { target: { value: 'Своя плазма' } });
  fireEvent.click(screen.getByRole('button', { name: 'Эритроциты' }));
  expect(input().value).toBe('Отмытые эритроциты');
  fireEvent.click(screen.getByRole('button', { name: 'Плазма' }));
  expect(input().value).toBe('Своя плазма');
});
