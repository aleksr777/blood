// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { navigate, renderApp } from './component-selection.fixture';

vi.mock('../transfusion-protocol/recipient-database-modal', () => ({
  RecipientDatabaseModal: ({ onClose }: { onClose: () => void }) => (
    <section role="dialog" aria-label="Реципиенты">
      <button type="button" onClick={onClose}>
        Закрыть список
      </button>
    </section>
  ),
}));

const openRecipientListAndReturn = (title: string) => {
  const source = screen.getByRole('dialog', { name: title });
  fireEvent.click(within(source).getByRole('button', { name: 'База данных реципиентов' }));
  expect(screen.queryByRole('dialog', { name: title })).toBeNull();
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Реципиенты' })).getByText('Закрыть список'),
  );
  expect(screen.getByRole('dialog', { name: title })).toBeTruthy();
};

it('returns to general transfusion data after closing the recipient list', () => {
  renderApp();
  fireEvent.click(document.querySelector('[data-cell-group="general"]')!);
  openRecipientListAndReturn('Общие данные о трансфузии');
});

it('returns to recipient data in the component request', async () => {
  renderApp();
  await navigate('Заявка в трансфузиологический кабинет', 'component-request');
  const cells = screen
    .getByRole('table', { name: 'Графы 1–12 заявки' })
    .querySelectorAll('tbody td');
  fireEvent.click(cells[4]);
  openRecipientListAndReturn('Данные реципиента');
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Данные реципиента' })).getByText('Close modal'),
  );
  fireEvent.click(screen.getByRole('button', { name: 'База данных реципиентов' }));
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Реципиенты' })).getByText('Закрыть список'),
  );
  expect(screen.queryByRole('dialog', { name: 'Данные реципиента' })).toBeNull();
});

it('returns to recipient data in the individual selection direction', async () => {
  renderApp();
  await navigate('Направление на индивидуальный подбор', 'summary-request');
  fireEvent.click(screen.getAllByText('Ф.И.О. реципиента:')[0]);
  openRecipientListAndReturn('Данные реципиента');
});
