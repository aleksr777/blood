// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { RecipientExaminationFields } from './recipient-examination-fields';
import { RecipientHistoryFields } from './recipient-history-fields';
import { SelectionFields } from './selection-fields';
import { ComplicationsFields } from './complications-fields';
import type { ProtocolValues } from './protocol-types';

afterEach(cleanup);

it('keeps antibody descriptions and transfusion history text across radio switches', () => {
  const Panel = () => {
    const [values, setValues] = useState<ProtocolValues>({
      alloimmuneAntibodyStatus: 'found',
      alloimmuneAntibodyDescription: 'Анти-K',
      previousTransfusionsStatus: 'had',
      previousTransfusions: 'Эритроциты, 2025',
      previousReactionsStatus: 'had',
      previousReactions: 'Крапивница',
    });
    const change = (next: ProtocolValues) => setValues((old) => ({ ...old, ...next }));
    return (
      <>
        <RecipientExaminationFields values={values} onChange={change} />
        <RecipientHistoryFields values={values} onChange={change} showObstetricHistory={false} />
      </>
    );
  };
  render(<Panel />);
  fireEvent.click(screen.getByRole('radio', { name: 'не найдены' }));
  fireEvent.click(screen.getByRole('radio', { name: 'найдены' }));
  expect((screen.getByLabelText('Описание найденных антител') as HTMLTextAreaElement).value).toBe(
    'Анти-K',
  );

  const transfusions = screen.getByRole('group', {
    name: 'Трансфузии компонентов крови в анамнезе',
  });
  fireEvent.click(within(transfusions).getByRole('radio', { name: 'Не было' }));
  fireEvent.click(within(transfusions).getByRole('radio', { name: 'Были' }));
  expect(
    (screen.getByLabelText('Трансфузии компонентов крови в анамнезе') as HTMLTextAreaElement).value,
  ).toBe('Эритроциты, 2025');

  const reactions = screen.getByRole('group', {
    name: 'Реакции и осложнения на трансфузии в анамнезе',
  });
  fireEvent.click(within(reactions).getByRole('radio', { name: 'Были' }));
  expect(
    (screen.getByLabelText('Реакции и осложнения на трансфузии в анамнезе') as HTMLTextAreaElement)
      .value,
  ).toBe('Крапивница');
});

it('keeps individual selection and complication details when their radios are switched back', () => {
  const Panel = () => {
    const [values, setValues] = useState<ProtocolValues>({
      selectionStatus: 'performed',
      selectionOrganization: 'Областной центр',
      complicationsStatus: 'had',
      symptoms: 'Сыпь',
    });
    const change = (next: ProtocolValues) => setValues((old) => ({ ...old, ...next }));
    return (
      <>
        <SelectionFields values={values} onChange={change} />
        <ComplicationsFields values={values} onChange={change} />
      </>
    );
  };
  render(<Panel />);
  fireEvent.click(screen.getByRole('radio', { name: 'Не проводился' }));
  fireEvent.click(screen.getByRole('radio', { name: 'Не было' }));
  fireEvent.click(screen.getByRole('radio', { name: 'Проводился' }));
  fireEvent.click(screen.getByRole('radio', { name: 'Были' }));
  expect(
    (
      screen.getByLabelText(
        'Медицинская организация, осуществившая индивидуальный подбор',
      ) as HTMLInputElement
    ).value,
  ).toBe('Областной центр');
  expect((screen.getByLabelText('Основные симптомы') as HTMLTextAreaElement).value).toBe('Сыпь');
});
