// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ComponentRequestIndividualSelectionFields } from './component-request-selection-fields';
import type { ComponentRequestDetailsValues } from './component-request-details-types';

vi.mock('./individual-selection-reason-select', () => ({
  IndividualSelectionReasonSelect: () => <div>Показание к подбору</div>,
}));
afterEach(cleanup);

it('keeps the typed reason when switching selection radio buttons', () => {
  const Field = () => {
    const [values, setValues] = useState<ComponentRequestDetailsValues>({
      requiredComponent: 'Эритроциты',
      componentCode: '',
      quantity: '',
      estimatedVolumeMl: '',
      transfusionIndicationCode: '',
      individualSelectionRequired: 'yes',
      individualSelectionCode: '3',
      indicationValues: {},
    });
    return (
      <>
        <ComponentRequestIndividualSelectionFields
          values={values}
          onChange={(next) => setValues((old) => ({ ...old, ...next }))}
        />
        <output>{JSON.stringify(values)}</output>
      </>
    );
  };
  render(<Field />);
  fireEvent.click(screen.getByRole('radio', { name: 'Да' }));
  expect(screen.queryByText('Показание к подбору')).toBeNull();
  expect(screen.getByText(/individualSelectionRequired/).textContent).toContain(
    '"individualSelectionRequired":""',
  );
  expect(screen.getByText(/individualSelectionCode/).textContent).toContain(
    '"individualSelectionCode":"3"',
  );
  fireEvent.click(screen.getByRole('radio', { name: 'Нет' }));
  expect((screen.getByRole('radio', { name: 'Нет' }) as HTMLInputElement).checked).toBe(true);
  expect(screen.getByText(/individualSelectionCode/).textContent).toContain(
    '"individualSelectionCode":"3"',
  );
  fireEvent.click(screen.getByRole('radio', { name: 'Нет' }));
  expect((screen.getByRole('radio', { name: 'Нет' }) as HTMLInputElement).checked).toBe(false);
  fireEvent.click(screen.getByRole('radio', { name: 'Да' }));
  expect(screen.getByText('Показание к подбору')).toBeTruthy();
  expect(screen.getByText(/individualSelectionCode/).textContent).toContain(
    '"individualSelectionCode":"3"',
  );
});
