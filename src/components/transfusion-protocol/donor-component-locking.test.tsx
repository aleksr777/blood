// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { formatIndications } from './indications-model';
import { ProtocolEditorModal } from './protocol-editor-modal';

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

const isBefore = (first: Node, second: Node) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

it.each(['donor', 'indications'] as const)(
  'показывает показания перед гемаконом после выбора группы и названия (%s)',
  (blockId) => {
    const onSave = vi.fn();
    render(
      <ProtocolEditorModal
        blockId={blockId}
        values={{}}
        bloodGroupWarning=""
        bloodGroupWarningDismissible={false}
        onDismissBloodGroupWarning={vi.fn()}
        componentUnitNumberWarning=""
        onDismissComponentUnitNumberWarning={vi.fn()}
        previousTransfusionSuggestion=""
        persistReusableOptions={false}
        onOpenRecipients={vi.fn()}
        onSelectRecipient={vi.fn()}
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );
    const dialog = screen.getByRole('dialog', {
      name: 'Компонент крови и показания к трансфузии',
    });
    expect(dialog.querySelector('fieldset[data-component-dependent]')).toBeNull();
    expect(
      screen.queryByRole('textbox', { name: 'Наименование компонента донорской крови' }),
    ).toBeNull();

    expect(screen.queryByText('Показания к трансфузии')).toBeNull();
    expect(screen.queryByText('Данные гемакона')).toBeNull();

    const select = screen.getByRole('button', { name: 'Эритроциты' }) as HTMLButtonElement;
    expect(select.disabled).toBe(false);
    fireEvent.click(select);
    const name = screen.getByRole('textbox', {
      name: 'Наименование компонента донорской крови',
    });
    expect(dialog.querySelector('fieldset[data-component-dependent]')).toBeNull();
    fireEvent.change(name, { target: { value: '   ' } });
    expect(dialog.querySelector('fieldset[data-component-dependent]')).toBeNull();
    fireEvent.change(name, { target: { value: 'Свой эритроцитный компонент' } });
    const indications = screen.getByText('Показания к трансфузии');
    const donor = screen.getByText('Данные гемакона');
    expect(isBefore(indications, donor)).toBe(true);
    expect(isBefore(name, indications)).toBe(true);
    const anemic = screen.getByRole('checkbox', { name: 'Анемический синдром' });
    expect(anemic.matches(':disabled')).toBe(false);
    fireEvent.click(anemic);
    expect(onSave).toHaveBeenLastCalledWith({ indicationRbcAnemicSyndrome: '1' });
    fireEvent.click(select);
    expect(select.getAttribute('aria-pressed')).toBe('false');
    expect(dialog.querySelector('fieldset[data-component-dependent]')).toBeNull();
    expect(name.isConnected).toBe(false);
    expect(onSave).toHaveBeenLastCalledWith(
      expect.objectContaining({
        componentGroup: '',
        indicationComponent: '',
        componentName: 'Свой эритроцитный компонент',
        lastSelectedComponentGroup: 'erythrocytes',
      }),
    );
  },
);

it('формирует запись об анемическом синдроме независимо от гемической гипоксии', () => {
  expect(
    formatIndications({
      indicationComponent: 'erythrocytes',
      indicationRbcAnemicSyndrome: '1',
    }),
  ).toBe('Анемический синдром.');
  expect(
    formatIndications({
      indicationComponent: 'erythrocytes',
      indicationRbcAnemicSyndrome: '1',
      indicationRbcHemicHypoxia: '1',
    }),
  ).toBe('Признаки гемической гипоксии. Анемический синдром.');
});
