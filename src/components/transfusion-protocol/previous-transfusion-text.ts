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

const legacyTransfusionLine = (line: string) => {
  const divider = line.indexOf(' — ');
  return divider > 0 && /^\d{2}\.\d{2}\.\d{4}(?:\s|$)/u.test(line)
    ? `${line.slice(0, 10)}${line.slice(divider)}`
    : line;
};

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

  const eligibleLines = eligible ? eligible.split('\n') : [];
  const visible = source
    .split('\n')
    .flatMap((line) => {
      let index = eligibleLines.indexOf(line);
      if (index < 0 && /^\d{2}\.\d{2}\.\d{4} — /u.test(line)) {
        index = eligibleLines.findIndex((candidate) => legacyTransfusionLine(candidate) === line);
      }
      return index < 0 ? [] : eligibleLines.splice(index, 1);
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
