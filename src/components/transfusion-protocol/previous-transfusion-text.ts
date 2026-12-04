import type { ProtocolValues } from './protocol-types';

export const splitPreviousTransfusionText = (values: ProtocolValues) => {
  const text = values.previousTransfusions ?? '';
  const generated = values.previousTransfusionsAutoText?.trim() ?? '';
  const remainder = text.slice(generated.length);
  if (
    !generated ||
    !text.startsWith(generated) ||
    (remainder && !remainder.startsWith('\n') && !remainder.startsWith('\r\n'))
  ) {
    return { generated: '', manual: text };
  }
  return { generated, manual: remainder.replace(/^\r?\n(?:\r?\n)?/u, '') };
};

export const combinePreviousTransfusionText = (generated: string, manual: string) =>
  generated ? `${generated}${manual ? `\n\n${manual}` : ''}` : manual;

export const availablePreviousTransfusionSuggestion = (
  values: ProtocolValues,
  suggestion: string,
  ready?: boolean,
) =>
  ready === undefined
    ? suggestion.trim() ||
      splitPreviousTransfusionText(values).generated ||
      values.previousTransfusionsSuggestedText?.trim() ||
      ''
    : ready
      ? suggestion.trim()
      : '';

export const reconcilePreviousTransfusionText = (
  values: ProtocolValues,
  eligible: string,
): ProtocolValues => {
  const source =
    values.previousTransfusionsAutoSourceText ?? values.previousTransfusionsAutoText ?? '';
  if (!source.trim()) return {};

  const { generated, manual } = splitPreviousTransfusionText(values);
  // An edited legacy block is manual text and must not be rewritten.
  if (values.previousTransfusionsAutoText?.trim() && !generated) return {};

  const eligibleLines = new Map<string, number>();
  for (const line of eligible.split('\n')) {
    eligibleLines.set(line, (eligibleLines.get(line) ?? 0) + 1);
  }
  const visible = source
    .split('\n')
    .filter((line) => {
      const count = eligibleLines.get(line) ?? 0;
      if (!count) return false;
      eligibleLines.set(line, count - 1);
      return true;
    })
    .join('\n');
  const combined = combinePreviousTransfusionText(visible, manual);
  if (
    values.previousTransfusionsAutoSourceText === source &&
    values.previousTransfusionsAutoText === visible &&
    values.previousTransfusions === combined
  )
    return {};

  return {
    previousTransfusionsAutoSourceText: source,
    previousTransfusionsAutoText: visible,
    previousTransfusions: combined,
  };
};

export const displayPreviousTransfusionValues = (
  values: ProtocolValues,
  suggestion: string,
  ready: boolean,
): ProtocolValues =>
  Number(values.recipientId) > 0
    ? { ...values, ...reconcilePreviousTransfusionText(values, ready ? suggestion : '') }
    : values;
