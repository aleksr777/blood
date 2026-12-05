// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  adoptCurrentRecipientFromValues,
  clearCurrentRecipientIfMatches,
  readCurrentRecipient,
} from '../../storage/repositories/current-recipient';
import { ComponentRequest } from './component-request';

vi.mock('../../storage/sqlite/database-client', () => ({
  database: {
    loadProtocolDraft: vi.fn(async () => ({ values: {}, protocolRecordId: null, updatedAt: 0 })),
    loadRegistrationDraft: vi.fn(async () => ({
      values: {},
      registrationRecordId: null,
      updatedAt: 0,
    })),
    listSavedOptions: vi.fn(async () => []),
    rememberSavedOption: vi.fn(async () => []),
    listDepartments: vi.fn(async () => []),
    rememberDepartment: vi.fn(async () => []),
  },
}));

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  adoptCurrentRecipientFromValues({
    recipientId: '1',
    recipientName: 'Иванов Иван Иванович',
    recipientBirthDate: '1980-01-15',
    medicalRecordNumber: '123',
    diagnosis: 'Анемия',
    recipientAbo: 'A(II)',
    recipientRh: 'Rh(+)',
  });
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

it('открывает одно окно для граф 1–5 с данными и обследованием реципиента', () => {
  render(<ComponentRequest />);
  const cells = screen
    .getByRole('table', { name: 'Графы 1–12 заявки' })
    .querySelectorAll('tbody td');
  fireEvent.click(cells[4]);
  const dialog = within(screen.getByRole('dialog'));
  expect(dialog.getByRole('group', { name: 'Реципиент' })).toBeTruthy();
  expect(dialog.getByRole('group', { name: 'Группа крови и антигены реципиента' })).toBeTruthy();
  expect(dialog.queryByRole('group', { name: 'Аллоиммунные антитела' })).toBeNull();
  expect(dialog.getByText('Группа крови AB0')).toBeTruthy();
  expect(dialog.getByText('Резус-принадлежность')).toBeTruthy();
  expect(dialog.getByText('Иванов Иван Иванович')).toBeTruthy();
  expect(dialog.getByText('15.01.1980')).toBeTruthy();
  expect(dialog.getByText('Анемия')).toBeTruthy();
  expect(
    dialog.getByRole('group', { name: 'Реципиент' }).querySelector('input, textarea'),
  ).toBeNull();
});

it('не позволяет заполнять заявку в окне данных без выбранного реципиента', () => {
  clearCurrentRecipientIfMatches(1);
  render(<ComponentRequest />);
  const cells = screen
    .getByRole('table', { name: 'Графы 1–12 заявки' })
    .querySelectorAll('tbody td');
  fireEvent.click(cells[0]);
  const dialog = within(screen.getByRole('dialog', { name: 'Данные реципиента' }));
  expect(dialog.getByRole('status').textContent).toContain('Выберите реципиента');
  expect(dialog.queryByRole('textbox', { name: 'Фамилия, имя, отчество реципиента' })).toBeNull();
  expect(
    dialog.getByRole('group', { name: 'Реципиент' }).querySelector('input, textarea'),
  ).toBeNull();
  expect(dialog.queryByRole('group', { name: 'Группа крови и антигены реципиента' })).toBeNull();
  expect(dialog.getByRole('button', { name: 'Новый реципиент' })).toBeTruthy();
  expect(dialog.getByRole('button', { name: 'База данных реципиентов' })).toBeTruthy();
});

it('снимает выбор из подраздела реципиента и очищает заявку', async () => {
  render(<ComponentRequest />);
  fireEvent.click(
    screen.getByRole('table', { name: 'Графы 1–12 заявки' }).querySelector('tbody td')!,
  );
  const dialog = within(screen.getByRole('dialog'));
  fireEvent.click(dialog.getByRole('button', { name: 'Отменить выбор' }));
  await waitFor(() =>
    expect(dialog.getByRole('status').textContent).toContain('Выберите реципиента'),
  );
  expect(readCurrentRecipient()).toBeNull();
  expect(dialog.queryByText('Иванов Иван Иванович')).toBeNull();
  expect(dialog.queryByRole('button', { name: 'Отменить выбор' })).toBeNull();
  expect(dialog.queryByRole('group', { name: 'Группа крови и антигены реципиента' })).toBeNull();
  expect(screen.getByRole('table', { name: 'Графы 1–12 заявки' }).textContent).not.toContain(
    'Иванов',
  );
});
