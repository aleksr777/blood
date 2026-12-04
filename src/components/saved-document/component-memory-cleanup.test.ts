import { expect, it } from 'vitest';
import { cleanComponentRequestDraft, cleanProtocolDraft } from './working-form-cleanup';

it('does not carry group names and codes into the next blank document', () => {
  expect(
    cleanProtocolDraft({
      componentGroup: 'erythrocytes',
      componentName: 'Эритроцитная взвесь',
      componentNamesByGroup: '{"erythrocytes":"Эритроцитная взвесь"}',
    }).componentNamesByGroup,
  ).toBe('');

  const request = {
    requiredComponent: 'Плазма свежезамороженная',
    componentCode: 'СЗП',
    indicationValues: {
      componentGroup: 'plasma-cryo',
      componentNamesByGroup: '{"plasma-cryo":"Плазма свежезамороженная"}',
      componentCodesByGroup: '{"plasma-cryo":"СЗП"}',
    },
  };
  expect(cleanComponentRequestDraft(request).indicationValues).toEqual({
    componentGroup: 'plasma-cryo',
  });
  expect(request.indicationValues.componentNamesByGroup).toContain('Плазма');
});
