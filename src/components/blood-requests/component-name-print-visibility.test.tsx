// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { DonorBlock } from '../transfusion-protocol/first-page-blocks-secondary';
import { ComponentRequestForm } from './component-request-form';
import { request } from './component-request-form.fixture';
import { visibleDirectionComponentValues } from './direction-indications';

afterEach(cleanup);

it('prints request component fields when the group and its visible input are filled', () => {
  const values = {
    ...request,
    indicationValues: { componentGroup: 'erythrocytes' },
    requiredComponent: '',
  };
  const form = (requiredComponent: string, componentCode = values.componentCode) => (
    <ComponentRequestForm
      values={{ ...values, requiredComponent, componentCode }}
      examination={{}}
      readOnly
      onEdit={() => {}}
    />
  );
  const { rerender } = render(form('', ''));
  const cells = () =>
    screen.getByRole('table', { name: 'Графы 1–12 заявки' }).querySelectorAll('tbody td');
  for (const name of ['', '   ']) {
    rerender(form(name, '   '));
    expect(
      Array.from(cells())
        .slice(5, 10)
        .every((cell) => cell.textContent === ''),
    ).toBe(true);
  }
  expect(cells()[0].textContent).toContain(request.recipientName);
  expect(values.componentCode).toBe('ЭВ-Л');
  rerender(form('Свой компонент', ''));
  expect(cells()[5].textContent).toContain('Свой компонент');
  expect(cells()[6].textContent).toContain('2');
  rerender(form('', 'МОЙ-1'));
  expect(cells()[5].textContent).toContain('МОЙ-1');
  rerender(form(request.requiredComponent));
  expect(cells()[5].textContent).toContain('ЭВ-Л');
  expect(cells()[6].textContent).toContain('2');
});

it('omits donor and indication values in the protocol until the name is entered', () => {
  const values = {
    componentGroup: 'erythrocytes',
    indicationComponent: 'erythrocytes',
    componentName: '',
    collectionOrganization: 'Станция крови',
    donorAbo: 'A(II)',
    amountMl: '250',
    indicationRbcAnemicSyndrome: '1',
  };
  const sheet = (componentName: string) => (
    <table>
      {(['indications', 'main', 'blood', 'dates'] as const).map((part) => (
        <DonorBlock
          key={part}
          part={part}
          values={{ ...values, componentName }}
          onOpenBlock={() => {}}
        />
      ))}
    </table>
  );
  const { container, rerender } = render(sheet(''));
  for (const name of ['', '   ']) {
    rerender(sheet(name));
    for (const hidden of ['Станция крови', 'A(II)', '250', 'Анемический синдром']) {
      expect(container.textContent).not.toContain(hidden);
    }
  }
  expect(values.collectionOrganization).toBe('Станция крови');
  rerender(sheet('Отмытые эритроциты'));
  expect(container.textContent).toContain('Станция крови');
  expect(container.textContent).toContain('Анемический синдром');
});

it('omits direction component details without deleting their draft values', () => {
  const draft = {
    requiredComponent: '',
    quantity: '2',
    individualSelectionIndications: 'Причина подбора',
    indicationValues: { componentGroup: 'erythrocytes', indicationRbcHemicHypoxia: '1' },
  };
  for (const name of ['', '   ']) {
    const hidden = visibleDirectionComponentValues({ ...draft, requiredComponent: name });
    expect(hidden.requiredComponent).toBe('');
    expect(hidden.quantity).toBe('');
    expect(hidden.individualSelectionIndications).toBe('');
    expect(hidden.indicationValues).toEqual({});
  }
  expect(draft.quantity).toBe('2');
  const restored = visibleDirectionComponentValues({
    ...draft,
    requiredComponent: 'Отмытые эритроциты',
  });
  expect(restored.quantity).toBe('2');
  expect(restored.indicationValues.indicationRbcHemicHypoxia).toBe('1');
});
