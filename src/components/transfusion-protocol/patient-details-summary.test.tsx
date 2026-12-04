// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PatientDetailsFields } from './patient-details-fields';

afterEach(cleanup);

it('shows the selected recipient as labeled data without input controls', () => {
  const onChange = vi.fn();
  const onOpenRecipients = vi.fn();
  render(
    <PatientDetailsFields
      displayOnly
      values={{
        recipientId: '7',
        recipientName: 'Иванов Иван Иванович',
        recipientBirthDate: '1980-01-02',
        recipientSex: 'Мужской',
        medicalRecordNumber: '123',
        department: 'ОРИТ',
        diagnosis: 'Анемия\nПосле операции',
      }}
      onChange={onChange}
      onOpenRecipients={onOpenRecipients}
      onSelectRecipient={vi.fn()}
    />,
  );
  const group = within(screen.getByRole('group', { name: 'Данные реципиента' }));
  expect(group.getByText('Иванов Иван Иванович')).toBeTruthy();
  expect(group.getByText('Дата рождения').parentElement?.querySelector('dd')?.textContent).toBe(
    '02.01.1980',
  );
  expect(group.getByText('Мужской')).toBeTruthy();
  expect(group.getByText('123')).toBeTruthy();
  expect(group.getByText('ОРИТ')).toBeTruthy();
  expect(group.getByText('Диагноз').parentElement?.querySelector('dd')?.textContent).toBe(
    'Анемия\nПосле операции',
  );
  expect(group.queryByRole('textbox')).toBeNull();
  expect(group.queryByRole('radio')).toBeNull();
  expect(
    screen
      .getByRole('group', { name: 'Данные реципиента' })
      .querySelector('input, textarea, select'),
  ).toBeNull();
  expect(group.getByRole('button', { name: 'Данные реципиента' })).toBeTruthy();
  fireEvent.click(group.getByRole('button', { name: 'Реципиенты' }));
  expect(onOpenRecipients).toHaveBeenCalledOnce();
  expect(onChange).not.toHaveBeenCalled();
});

it('shows selection actions without fields before choosing a recipient', () => {
  render(
    <PatientDetailsFields
      displayOnly
      values={{}}
      onChange={vi.fn()}
      onOpenRecipients={vi.fn()}
      onSelectRecipient={vi.fn()}
    />,
  );
  const group = within(screen.getByRole('group', { name: 'Данные реципиента' }));
  expect(group.getByRole('status').textContent).toContain('Выберите реципиента');
  expect(group.getByRole('button', { name: 'Новый реципиент' })).toBeTruthy();
  expect(group.queryByRole('textbox')).toBeNull();
  expect(group.queryByText('Дата рождения')).toBeNull();
});

it('shows archived recipient values and archived age without editing controls', () => {
  render(
    <PatientDetailsFields
      displayOnly
      savedDocument
      archivedAge="40 лет"
      values={{ recipientName: 'Иванов', recipientBirthDate: '1980-01-02' }}
      onChange={vi.fn()}
    />,
  );
  const group = within(screen.getByRole('group', { name: 'Данные реципиента' }));
  expect(group.getByText('40 лет')).toBeTruthy();
  expect(group.getByText('Иванов')).toBeTruthy();
  expect(group.queryByRole('button', { name: 'Данные реципиента' })).toBeNull();
  expect(group.queryByRole('textbox')).toBeNull();
});
