// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { ComponentRequestQuantityFields } from './component-request-quantity-fields';
import { TRANSFUSION_INDICATIONS } from './component-request-447n';
import type { ComponentRequestDetailsValues } from './component-request-details-types';

afterEach(cleanup);

it('allows a selected transfusion indication to be cleared using the blank first option', () => {
  const Field = () => {
    const [values, setValues] = useState<ComponentRequestDetailsValues>({
      requiredComponent: '',
      componentCode: '',
      quantity: '',
      estimatedVolumeMl: '',
      transfusionIndicationCode: '',
      individualSelectionRequired: '',
      individualSelectionCode: '',
      indicationValues: {},
    });
    return (
      <ComponentRequestQuantityFields
        values={values}
        indications={TRANSFUSION_INDICATIONS}
        selectedIndication={TRANSFUSION_INDICATIONS.find(
          ({ code }) => code === values.transfusionIndicationCode,
        )}
        onChange={(next) => setValues((current) => ({ ...current, ...next }))}
      />
    );
  };
  render(<Field />);
  const select = screen.getByRole('button', {
    name: 'Код показания к трансфузии (графа 8)',
  });
  fireEvent.click(select);
  const list = screen.getByRole('listbox', { name: 'Код показания к трансфузии (графа 8)' });
  const empty = within(list).getAllByRole('option')[0];
  expect(empty.textContent).toBe('');
  expect(screen.queryByText('Выберите показание')).toBeNull();
  fireEvent.click(within(list).getByRole('option', { name: /^1\.1 —/ }));
  expect(select.textContent).toContain('1.1 —');
  fireEvent.click(select);
  fireEvent.click(
    within(list).getByRole('option', {
      name: 'Очистить поле: Код показания к трансфузии (графа 8)',
    }),
  );
  expect(select.textContent).not.toContain('1.1');
});
