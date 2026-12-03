// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { ComponentRequestForm } from './component-request-form';
import { request } from './component-request-form.fixture';

afterEach(cleanup);

it('hides a remembered selection reason from print while the radio says no', () => {
  const { rerender } = render(
    <ComponentRequestForm
      values={{ ...request, individualSelectionRequired: 'no' }}
      examination={{}}
      readOnly
      onEdit={() => {}}
    />,
  );
  const cells = screen
    .getByRole('table', { name: 'Графы 1–12 заявки' })
    .querySelectorAll('tbody td');
  expect(cells[8].textContent).toBe('нет');
  expect(cells[9].textContent).toBe('');
  rerender(<ComponentRequestForm values={request} examination={{}} readOnly onEdit={() => {}} />);
  expect(cells[9].textContent).not.toBe('');
});
