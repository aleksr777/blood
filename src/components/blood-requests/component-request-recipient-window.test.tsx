// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { recipientFieldSessionKey } from '../transfusion-protocol/recipient-field-session';
import { ComponentRequest } from './component-request';

vi.mock('../../storage/sqlite/database-client', () => ({
  database: {
    loadProtocolDraft: vi.fn(async () => ({ values: {}, protocolRecordId: null, updatedAt: 0 })),
    listSavedOptions: vi.fn(async () => []),
    listDepartments: vi.fn(async () => []),
  },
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

it.each([0, 1, 2, 3, 4])('opens only recipient details when clicking column %i', (index) => {
  window.sessionStorage.setItem(recipientFieldSessionKey('new'), 'true');
  window.sessionStorage.setItem(
    recipientFieldSessionKey('edit'),
    '{"id":1,"fullName":"Иванов","profile":{}}',
  );
  render(<ComponentRequest />);

  const cells = screen
    .getByRole('table', { name: 'Графы 1–12 заявки' })
    .querySelectorAll('tbody td');
  fireEvent.click(cells[index]);

  expect(screen.getAllByRole('dialog')).toHaveLength(1);
  expect(screen.getByRole('dialog', { name: 'Данные реципиента' })).toBeTruthy();
  expect(screen.queryByRole('dialog', { name: 'Новый реципиент' })).toBeNull();
  expect(window.sessionStorage.getItem(recipientFieldSessionKey('new'))).toBeNull();
  expect(window.sessionStorage.getItem(recipientFieldSessionKey('edit'))).toBeNull();
});

it('restores nested creation on reload when recipient details were already open', () => {
  window.sessionStorage.setItem('blood:ui:component-request:editor', '"recipient"');
  window.sessionStorage.setItem(recipientFieldSessionKey('new'), 'true');
  render(<ComponentRequest />);

  expect(screen.getByRole('dialog', { name: 'Данные реципиента' })).toBeTruthy();
  expect(screen.getByRole('dialog', { name: 'Новый реципиент' })).toBeTruthy();
});
