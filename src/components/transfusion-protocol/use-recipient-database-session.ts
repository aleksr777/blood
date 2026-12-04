import { useState } from 'react';
import type {
  BloodRequestRecord,
  ProtocolRecord,
  RecipientRecord,
  RegistrationRecord,
} from '../../storage/repositories/recipients';
import {
  rememberSavedDocumentList,
  type SavedDocumentListLocation,
} from '../saved-document/saved-document-list';
import type { SavedDocumentKind } from '../saved-document/saved-document-navigation';
import { isBoolean, useSessionState } from '../workspace-session/use-session-state';
import {
  initialRegistryRecipient,
  isRecipientRecord,
  isSavedRecipientRecord,
} from './recipient-session';
export const useRecipientDatabaseSession = ({
  initialList,
  initialRecipientId,
  initialRecipientName,
  onClose,
}: {
  initialList: SavedDocumentListLocation | null;
  initialRecipientId: number | null;
  initialRecipientName: string;
  onClose: () => void;
}) => {
  const prefix = `blood:ui:registry:${window.location.hash}:`;
  const selectedKey = `${prefix}selected`;
  const queryKey = `${prefix}query`;
  const [initialRecipient] = useState(() =>
    initialRegistryRecipient({
      initialList,
      initialRecipientId,
      initialRecipientName,
      selectedKey,
    }),
  );
  const [query, setQuery] = useSessionState(
    queryKey,
    initialList?.query ?? '',
    (value): value is string => typeof value === 'string',
  );
  const [selected, setSelected] = useSessionState<RecipientRecord | null>(
    selectedKey,
    null,
    isRecipientRecord,
  );
  const [creating, setCreating] = useSessionState(`${prefix}creating`, false, isBoolean);
  const [editing, setEditing] = useSessionState<RecipientRecord | null>(
    `${prefix}editing`,
    null,
    isRecipientRecord,
  );
  const [deleting, setDeleting] = useSessionState<RecipientRecord | null>(
    `${prefix}deleting`,
    null,
    isRecipientRecord,
  );
  const [deletingRecord, setDeletingRecord] = useSessionState<ProtocolRecord | null>(
    `${prefix}deleting-protocol`,
    null,
    isSavedRecipientRecord<ProtocolRecord>,
  );
  const [deletingRegistrationRecord, setDeletingRegistrationRecord] =
    useSessionState<RegistrationRecord | null>(
      `${prefix}deleting-registration`,
      null,
      isSavedRecipientRecord<RegistrationRecord>,
    );
  const [deletingBloodRequestRecord, setDeletingBloodRequestRecord] =
    useSessionState<BloodRequestRecord | null>(
      `${prefix}deleting-request`,
      null,
      isSavedRecipientRecord<BloodRequestRecord>,
    );
  const close = () => {
    Object.keys(window.sessionStorage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => window.sessionStorage.removeItem(key));
    onClose();
  };
  const rememberList = (kind: SavedDocumentKind, record: { id: number; recipientId: number }) =>
    rememberSavedDocumentList({
      kind,
      recipientId: record.recipientId,
      recordId: record.id,
      query,
    });
  const openExistingRecipient = (recipient: RecipientRecord) => {
    setQuery('');
    setSelected(recipient);
  };
  return {
    initialRecipient,
    queryKey,
    query,
    setQuery,
    selected,
    setSelected,
    creating,
    setCreating,
    editing,
    setEditing,
    deleting,
    setDeleting,
    deletingRecord,
    setDeletingRecord,
    deletingRegistrationRecord,
    setDeletingRegistrationRecord,
    deletingBloodRequestRecord,
    setDeletingBloodRequestRecord,
    close,
    rememberList,
    openExistingRecipient,
  };
};
