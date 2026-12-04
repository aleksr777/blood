import type { RecipientRecord } from '../../storage/repositories/recipients';
import type {
  BloodRequestRecord,
  ProtocolRecord,
  RegistrationRecord,
} from '../../storage/repositories/recipients';
import { readCurrentRecipient } from '../../storage/repositories/current-recipient';
import type { SavedDocumentListLocation } from '../saved-document/saved-document-list';
import { readSessionState } from '../workspace-session/use-session-state';

export const initialRegistryRecipient = ({
  initialList,
  initialRecipientId,
  initialRecipientName,
  selectedKey,
}: {
  initialList: SavedDocumentListLocation | null;
  initialRecipientId: number | null;
  initialRecipientName: string;
  selectedKey: string;
}) => {
  const currentRecipient = readCurrentRecipient();
  const requestedId =
    initialList?.recipientId ??
    readSessionState(selectedKey, null, isRecipientRecord)?.id ??
    initialRecipientId;
  const id =
    typeof requestedId === 'number' && requestedId > 0
      ? requestedId
      : (currentRecipient?.id ?? null);
  const name =
    initialRecipientName.trim() || (currentRecipient?.id === id ? currentRecipient.fullName : '');
  return { id, name };
};

export const isRecipientRecord = (value: unknown): value is RecipientRecord | null => {
  if (value === null) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Partial<RecipientRecord>;
  return (
    typeof record.id === 'number' &&
    typeof record.fullName === 'string' &&
    Boolean(record.profile) &&
    typeof record.profile === 'object'
  );
};

export const isSavedRecipientRecord = <
  T extends ProtocolRecord | RegistrationRecord | BloodRequestRecord,
>(
  value: unknown,
): value is T | null => {
  if (value === null) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as { id?: unknown; recipientId?: unknown; values?: unknown };
  return (
    typeof record.id === 'number' &&
    typeof record.recipientId === 'number' &&
    Boolean(record.values) &&
    typeof record.values === 'object'
  );
};
