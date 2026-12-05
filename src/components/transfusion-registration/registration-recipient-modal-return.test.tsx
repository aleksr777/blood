// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { TransfusionRegistration } from './transfusion-registration';

vi.mock('../../storage/repositories/registration-draft', () => ({
  loadRegistrationDraft: vi.fn(async () => ({
    values: {},
    registrationRecordId: null,
    updatedAt: 1,
  })),
  saveRegistrationDraft: vi.fn(async () => undefined),
  clearRegistrationDraft: vi.fn(async () => undefined),
}));
vi.mock('../../storage/sqlite/database-client', () => ({
  database: {
    listSavedOptions: vi.fn(async () => []),
    listDepartments: vi.fn(async () => []),
  },
}));
vi.mock('../transfusion-protocol/recipient-database-modal', () => ({
  RecipientDatabaseModal: ({ onClose }: { onClose: () => void }) => (
    <section role="dialog" aria-label="Реципиенты">
      <button type="button" onClick={onClose}>
        Закрыть список
      </button>
    </section>
  ),
}));

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.stubGlobal('matchMedia', () => ({ matches: true, addListener() {}, removeListener() {} }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.setAttribute('open', '');
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.removeAttribute('open');
      },
    },
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('returns to registration recipient data after the recipient list closes', async () => {
  render(<TransfusionRegistration />);
  fireEvent.click(
    await screen.findByRole('button', { name: 'Данные реципиента. Нажмите для заполнения' }),
  );
  const source = screen.getByRole('dialog', { name: 'Данные реципиента' });
  expect(within(source).getByRole('status').textContent).toContain('Выберите реципиента');
  expect(
    within(source).queryByRole('textbox', { name: 'Фамилия, имя, отчество реципиента' }),
  ).toBeNull();
  expect(within(source).queryByText('Дата рождения')).toBeNull();
  expect(within(source).getByRole('button', { name: 'Новый реципиент' })).toBeTruthy();
  fireEvent.click(within(source).getByRole('button', { name: 'База данных реципиентов' }));
  expect(screen.queryByRole('dialog', { name: 'Данные реципиента' })).toBeNull();
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Реципиенты' })).getByText('Закрыть список'),
  );
  expect(screen.getByRole('dialog', { name: 'Данные реципиента' })).toBeTruthy();
});
