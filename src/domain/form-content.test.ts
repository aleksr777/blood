import { expect, it } from 'vitest';
import { getFormContentKey } from './form-content';

it('does not create a duplicate form just because a history suggestion is remembered', () => {
  const original = {
    previousTransfusions: 'Ручной анамнез',
    recipientProfileSnapshot: { previousTransfusions: 'Ручной анамнез' },
  };
  expect(
    getFormContentKey({
      ...original,
      previousTransfusionsSuggestedText: 'Сформированная сводка',
      recipientProfileSnapshot: {
        ...original.recipientProfileSnapshot,
        previousTransfusionsSuggestedText: 'Сформированная сводка',
      },
    }),
  ).toBe(getFormContentKey(original));
  expect(getFormContentKey({ ...original, previousTransfusions: 'Изменённый анамнез' })).not.toBe(
    getFormContentKey(original),
  );
});

it('ignores remembered component names and codes when comparing form content', () => {
  const original = {
    componentGroup: 'plasma-cryo',
    indicationValues: { componentGroup: 'plasma-cryo' },
  };
  expect(
    getFormContentKey({
      ...original,
      componentNamesByGroup: '{"erythrocytes":"Эритроциты"}',
      indicationValues: {
        ...original.indicationValues,
        componentNamesByGroup: '{"plasma-cryo":"Плазма"}',
        componentCodesByGroup: '{"plasma-cryo":"СЗП"}',
      },
    }),
  ).toBe(getFormContentKey(original));
});
