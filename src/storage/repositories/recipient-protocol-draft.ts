import type { ProtocolDraftState, ProtocolValuesRecord } from '../sqlite/database-types';
import { getProtocolHemaconWarning } from '../../domain/protocol-hemacon';
import { hasDocumentContent } from '../../domain/document-content';
import { saveProtocolRecord } from './recipients';

const keyFor = (recipientId: number) => `blood:recipient-protocol-draft:${recipientId}`;

export const preserveRecipientProtocolDraft = (
  recipientId: number,
  values: ProtocolValuesRecord,
) => {
  window.localStorage.setItem(keyFor(recipientId), JSON.stringify(values));
};

export const readRecipientProtocolDraft = (recipientId: number): ProtocolValuesRecord | null => {
  const raw = window.localStorage.getItem(keyFor(recipientId));
  if (!raw) return null;
  try {
    const values: unknown = JSON.parse(raw);
    if (
      values === null ||
      typeof values !== 'object' ||
      Array.isArray(values) ||
      !Object.values(values).every((value) => typeof value === 'string')
    )
      return null;
    return values as ProtocolValuesRecord;
  } catch (error) {
    console.error('Не удалось прочитать черновик протокола реципиента:', error);
    return null;
  }
};

export const clearRecipientProtocolDraft = (recipientId: number) => {
  window.localStorage.removeItem(keyFor(recipientId));
};

export const archivePreviousProtocolDraft = async (
  draft: ProtocolDraftState,
  nextRecipientId: number,
) => {
  const recipientId = Number(draft.values.recipientId);
  if (
    !Number.isSafeInteger(recipientId) ||
    recipientId <= 0 ||
    recipientId === nextRecipientId ||
    !draft.values.recipientName?.trim() ||
    draft.protocolRecordId !== null ||
    !hasDocumentContent('protocol', { ...draft.values, doctorName: '', nurseName: '' })
  )
    return false;

  if (getProtocolHemaconWarning(draft.values)) {
    preserveRecipientProtocolDraft(recipientId, draft.values);
    return false;
  }
  await saveProtocolRecord(draft.values);
  return true;
};
