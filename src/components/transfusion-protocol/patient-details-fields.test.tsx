// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PatientDetailsFields } from './patient-details-fields';

vi.mock('../../storage/repositories/departments', () => ({
  loadDepartments: vi.fn(async () => []),
}));
afterEach(cleanup);

it('selects and clears sex with two radio buttons', () => {
  const Field = () => {
    const [values, setValues] = useState({ recipientSex: 'Мужской' });
    return (
      <PatientDetailsFields
        values={values}
        onChange={(next) => setValues((current) => ({ ...current, ...next }))}
      />
    );
  };
  render(<Field />);
  const sex = within(screen.getByRole('group', { name: 'Пол' }));
  const male = sex.getByRole('radio', { name: 'Мужской' }) as HTMLInputElement;
  const female = sex.getByRole('radio', { name: 'Женский' }) as HTMLInputElement;
  expect(male.checked).toBe(true);
  fireEvent.click(female);
  expect(female.checked).toBe(true);
  expect(male.checked).toBe(false);
  fireEvent.click(female);
  expect(female.checked).toBe(false);
});

it('edits patient identity and admission fields in the shared modal section', () => {
  const onChange = vi.fn();
  render(
    <PatientDetailsFields
      values={{ recipientName: 'Иванов', recipientBirthDate: '1980-01-02' }}
      onChange={onChange}
      onOpenRecipients={vi.fn()}
      onSelectRecipient={vi.fn()}
    />,
  );
  const group = within(screen.getByRole('group', { name: 'Реципиент' }));
  expect(group.getByText('Возраст')).toBeTruthy();
  expect(group.getByText('Пол')).toBeTruthy();
  fireEvent.change(group.getByRole('textbox', { name: 'Фамилия, имя, отчество реципиента' }), {
    target: { value: 'Петров' },
  });
  fireEvent.change(group.getByLabelText('№ медицинской карты'), { target: { value: '123' } });
  fireEvent.change(group.getByLabelText('Отделение'), { target: { value: 'ОРИТ' } });
  fireEvent.change(group.getByLabelText('Диагноз'), { target: { value: 'Анемия' } });
  expect(onChange.mock.calls.map(([patch]) => patch)).toEqual([
    { recipientName: 'Петров' },
    { medicalRecordNumber: '123' },
    { department: 'ОРИТ' },
    { diagnosis: 'Анемия' },
  ]);
});

it('preserves the identity in an archived document while allowing the diagnosis to be edited', () => {
  const onChange = vi.fn();
  render(
    <PatientDetailsFields
      values={{ recipientName: 'Иванов', recipientBirthDate: '1980-01-02' }}
      onChange={onChange}
      savedDocument
      archivedAge="40 лет"
    />,
  );
  const group = within(screen.getByRole('group', { name: 'Реципиент' }));
  expect(
    (group.getByLabelText('Фамилия, имя, отчество реципиента') as HTMLInputElement).readOnly,
  ).toBe(true);
  expect(group.getByText('40 лет')).toBeTruthy();
  expect(group.queryByRole('button', { name: 'Новый' })).toBeNull();
  fireEvent.change(group.getByLabelText('Диагноз'), { target: { value: 'Анемия' } });
  expect(onChange).toHaveBeenCalledWith({ diagnosis: 'Анемия' });
});

it('does not offer today as a birth date in the shared recipient form', () => {
  render(<PatientDetailsFields values={{}} onChange={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Выбрать дату' }));
  const calendar = within(screen.getByRole('dialog', { name: 'Выбор даты' }));
  expect(calendar.queryByRole('button', { name: /^Сегодня/ })).toBeNull();
  expect(calendar.getByRole('button', { name: 'Следующий месяц' })).toBeTruthy();
});

it('blocks recipient fields until a recipient is selected, leaving selection actions available', () => {
  const onChange = vi.fn();
  const onOpenRecipients = vi.fn();
  const selection = {
    onChange,
    onOpenRecipients,
    onSelectRecipient: vi.fn(),
    requireSelection: true,
  };
  const { rerender } = render(<PatientDetailsFields values={{}} {...selection} />);
  const group = within(screen.getByRole('group', { name: 'Реципиент' }));

  expect(group.getByRole('status').textContent).toContain('Выберите реципиента');
  expect(group.queryByRole('textbox', { name: 'Фамилия, имя, отчество реципиента' })).toBeNull();
  expect(group.getByLabelText('Дата рождения').matches(':disabled')).toBe(true);
  expect(group.getByRole('button', { name: 'Выбрать дату' }).matches(':disabled')).toBe(true);
  expect(group.getByRole('radio', { name: 'Мужской' }).matches(':disabled')).toBe(true);
  expect(group.getByRole('radio', { name: 'Женский' }).matches(':disabled')).toBe(true);
  expect(group.getByLabelText('№ медицинской карты').matches(':disabled')).toBe(true);
  expect(group.getByLabelText('Отделение').matches(':disabled')).toBe(true);
  expect(group.getByLabelText('Диагноз').matches(':disabled')).toBe(true);
  fireEvent.click(group.getByRole('button', { name: 'База данных реципиентов' }));
  expect(onOpenRecipients).toHaveBeenCalledOnce();
  expect(group.getByRole('button', { name: 'Новый реципиент' })).toBeTruthy();
  expect(onChange).not.toHaveBeenCalled();

  rerender(
    <PatientDetailsFields values={{ recipientId: '7', recipientName: 'Иванов' }} {...selection} />,
  );
  expect(group.queryByRole('status')).toBeNull();
  expect(group.getByRole('textbox', { name: 'Фамилия, имя, отчество реципиента' })).toBeTruthy();
  expect(group.getByLabelText('Дата рождения').matches(':disabled')).toBe(false);
  expect(group.getByRole('button', { name: 'Редактировать данные реципиента' })).toBeTruthy();
});
