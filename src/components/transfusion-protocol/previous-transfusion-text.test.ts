import { expect, it } from 'vitest';
import type { ProtocolValues } from './protocol-types';
import {
  combinePreviousTransfusionText,
  splitPreviousTransfusionText,
  reconcilePreviousTransfusionText,
  availablePreviousTransfusionSuggestion,
  displayPreviousTransfusionValues,
} from './previous-transfusion-text';

it('round-trips generated and manually entered multiline history without losing whitespace', () => {
  const generated = 'Первая трансфузия\nВторая трансфузия';
  const manual = '\nРучное дополнение; подробности\nЕщё строка  ';
  const combined = combinePreviousTransfusionText(generated, manual);
  expect(
    splitPreviousTransfusionText({
      previousTransfusions: combined,
      previousTransfusionsAutoText: generated,
    }),
  ).toEqual({ generated, manual });
  expect(combinePreviousTransfusionText('', manual)).toBe(manual);
});

it('does not protect or discard a legacy text that no longer contains its generated marker', () => {
  for (const text of ['', 'Отредактированная запись', 'Сводка без разделителя']) {
    expect(
      splitPreviousTransfusionText({
        previousTransfusions: text,
        previousTransfusionsAutoText: 'Сводка',
      }),
    ).toEqual({ generated: '', manual: text });
  }
});

it('recognizes a previously inserted block with no manual addition', () => {
  expect(
    splitPreviousTransfusionText({
      previousTransfusions: 'Сводка',
      previousTransfusionsAutoText: 'Сводка',
    }),
  ).toEqual({ generated: 'Сводка', manual: '' });
});

it('temporarily hides a later accepted transfusion and restores it after correcting the date', () => {
  const first = '24.10.2026 — Первый компонент, 250 мл';
  const later = '25.10.2026 — Поздний компонент, 250 мл';
  const source = `${later}\n${first}`;
  const initial: ProtocolValues = {
    previousTransfusionsAutoText: source,
    previousTransfusions: `${source}\n\nРучная запись`,
  };
  const hidden = { ...initial, ...reconcilePreviousTransfusionText(initial, first) };
  expect(hidden.previousTransfusionsAutoSourceText).toBe(source);
  expect(hidden.previousTransfusions).toBe(`${first}\n\nРучная запись`);

  const restored = { ...hidden, ...reconcilePreviousTransfusionText(hidden, source) };
  expect(restored.previousTransfusions).toBe(`${source}\n\nРучная запись`);
});

it('does not offer an old saved suggestion while eligibility is loading or empty', () => {
  const values = {
    previousTransfusionsAutoText: 'Поздняя трансфузия',
    previousTransfusions: 'Поздняя трансфузия',
    previousTransfusionsSuggestedText: 'Поздняя трансфузия',
  };
  expect(availablePreviousTransfusionSuggestion(values, '', false)).toBe('');
  expect(availablePreviousTransfusionSuggestion(values, '', true)).toBe('');
  expect(availablePreviousTransfusionSuggestion(values, '', undefined)).toBe('Поздняя трансфузия');
});

it('keeps only the eligible count when two records have identical printed lines', () => {
  const line = '25.10.2026 — Эритроциты, 250 мл';
  const original = {
    previousTransfusionsAutoText: `${line}\n${line}`,
    previousTransfusions: `${line}\n${line}`,
  };
  expect(reconcilePreviousTransfusionText(original, line).previousTransfusions).toBe(line);
});

it('projects eligible history for a read-only form without changing its saved values', () => {
  const values = {
    recipientId: '1',
    previousTransfusionsAutoText: 'Поздняя запись\nРанняя запись',
    previousTransfusions: 'Поздняя запись\nРанняя запись\n\nРучной текст',
  };
  expect(displayPreviousTransfusionValues(values, 'Ранняя запись', true).previousTransfusions).toBe(
    'Ранняя запись\n\nРучной текст',
  );
  expect(values.previousTransfusions).toContain('Поздняя запись');
});

it('upgrades accepted date-only lines to timed entries without adding later duplicates', () => {
  const legacy = '01.12.2026 — Эритроциты, 320 мл';
  const early = '01.12.2026 07:15–08:00 — Эритроциты, 320 мл';
  const late = '01.12.2026 09:30–10:00 — Эритроциты, 320 мл';
  const original: ProtocolValues = {
    previousTransfusionsAutoText: `${legacy}\n${legacy}`,
    previousTransfusions: `${legacy}\n${legacy}\n\nРучной текст`,
  };
  const hidden = { ...original, ...reconcilePreviousTransfusionText(original, early) };
  expect(hidden.previousTransfusionsAutoText).toBe(early);
  expect(hidden.previousTransfusions).toBe(`${early}\n\nРучной текст`);
  expect(hidden.previousTransfusionsAutoSourceText).toBe(`${legacy}\n${legacy}`);

  const restored = reconcilePreviousTransfusionText(hidden, `${late}\n${early}`);
  expect(restored.previousTransfusionsAutoText).toBe(`${late}\n${early}`);
  expect(restored.previousTransfusions).toBe(`${late}\n${early}\n\nРучной текст`);
});
