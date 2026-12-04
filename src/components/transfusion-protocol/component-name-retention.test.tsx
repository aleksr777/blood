// @vitest-environment jsdom
import { useState, type ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ProtocolEditorModal } from './protocol-editor-modal';
import type { ProtocolValues } from './protocol-types';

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

const nameInput = () =>
  screen.getByRole('textbox', {
    name: 'Наименование компонента донорской крови',
  }) as HTMLInputElement;

it('keeps a different entered name for each component group through editor updates and reopening', () => {
  const Editor = () => {
    const [values, setValues] = useState<ProtocolValues>({
      componentGroup: 'erythrocytes',
      indicationComponent: 'erythrocytes',
      componentName: 'Отмытые эритроциты',
    });
    const [open, setOpen] = useState(true);
    return (
      <>
        <button onClick={() => setOpen(!open)}>Открыть редактор</button>
        {open && (
          <ProtocolEditorModal
            blockId="donor"
            values={values}
            bloodGroupWarning=""
            bloodGroupWarningDismissible={false}
            onDismissBloodGroupWarning={vi.fn()}
            componentUnitNumberWarning=""
            onDismissComponentUnitNumberWarning={vi.fn()}
            previousTransfusionSuggestion=""
            persistReusableOptions={false}
            onOpenRecipients={vi.fn()}
            onSelectRecipient={vi.fn()}
            onSave={(changes) => setValues((current) => ({ ...current, ...changes }))}
            onClose={vi.fn()}
          />
        )}
      </>
    );
  };
  render(<Editor />);
  fireEvent.change(nameInput(), { target: { value: 'Свой эритроцитный компонент' } });
  fireEvent.click(screen.getByRole('button', { name: 'Плазма' }));
  expect(nameInput().value).toBe('');
  fireEvent.change(nameInput(), { target: { value: 'Своя плазма' } });
  fireEvent.click(screen.getByRole('button', { name: 'Эритроциты' }));
  expect(nameInput().value).toBe('Свой эритроцитный компонент');
  fireEvent.click(screen.getByRole('button', { name: 'Плазма' }));
  expect(nameInput().value).toBe('Своя плазма');
  fireEvent.click(screen.getByRole('button', { name: 'Открыть редактор' }));
  fireEvent.click(screen.getByRole('button', { name: 'Открыть редактор' }));
  expect(nameInput().value).toBe('Своя плазма');
  fireEvent.click(screen.getByRole('button', { name: 'Эритроциты' }));
  expect(nameInput().value).toBe('Свой эритроцитный компонент');
});
