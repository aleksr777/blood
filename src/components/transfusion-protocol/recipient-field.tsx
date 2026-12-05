import { useState } from 'react';
import {
  createRecipient,
  getRecipientById,
  updateRecipient,
  type RecipientRecord,
} from '../../storage/repositories/recipients';
import { runRecipientOperation } from '../../storage/repositories/recipient-operation-queue';
import { RecipientEditModal } from './recipient-edit-modal';
import { RecipientFieldControl } from './recipient-field-control';
import { RecipientNewModal } from './recipient-new-modal';
import { hasSelectedRecipient } from './recipient-selection';
import type { ProtocolValues } from './protocol-types';
import styles from './recipient-field.module.css';
import { isBoolean, useSessionState } from '../workspace-session/use-session-state';
import { isRecipientRecord } from './recipient-session';
import { recipientFieldSessionKey } from './recipient-field-session';

type Props = {
  value: string;
  recipientId?: string;
  hideInput?: boolean;
  onChange: (value: string) => void;
  onRecipientDisconnected?: (recipientId: number) => void;
  onSelectRecipient: (recipient: RecipientRecord) => void | boolean | Promise<void | boolean>;
  onOpenRecipients: () => void;
};

export const RecipientField = ({
  value,
  recipientId,
  hideInput = false,
  onChange,
  onSelectRecipient,
  onRecipientDisconnected,
  onOpenRecipients,
}: Props) => {
  const [newRecipientOpen, setNewRecipientOpen] = useSessionState(
    recipientFieldSessionKey('new'),
    false,
    isBoolean,
  );
  const [editingRecipient, setEditingRecipient] = useSessionState<RecipientRecord | null>(
    recipientFieldSessionKey('edit'),
    null,
    isRecipientRecord,
  );
  const [loadingRecipient, setLoadingRecipient] = useState(false);
  const [error, setError] = useState('');
  const selectedId = Number(recipientId);
  const selected = hasSelectedRecipient(recipientId);

  const select = async (recipient: RecipientRecord) => {
    if ((await onSelectRecipient(recipient)) === false) {
      throw new Error('Не удалось выбрать реципиента. Повторите действие.');
    }
  };

  const create = async (fullName: string, values: ProtocolValues) => {
    const created = await createRecipient(fullName, values);
    await select(created);
  };

  const openSelectedRecipient = async () => {
    if (!selected || loadingRecipient) return;
    setError('');
    setLoadingRecipient(true);
    try {
      const recipient = await runRecipientOperation(() => getRecipientById(selectedId));
      if (!recipient) throw new Error('Карточка реципиента не найдена. Выберите пациента заново.');
      setEditingRecipient(recipient);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Не удалось открыть карточку.');
    } finally {
      setLoadingRecipient(false);
    }
  };

  const saveSelectedRecipient = async (values: ProtocolValues) => {
    if (!editingRecipient) return;
    const updated = await runRecipientOperation(() => updateRecipient(editingRecipient.id, values));
    await select(updated);
  };

  return (
    <>
      <RecipientFieldControl
        value={value}
        hideInput={hideInput}
        hasSelectedRecipient={selected}
        loadingRecipient={loadingRecipient}
        onChange={onChange}
        onCreate={() => setNewRecipientOpen(true)}
        onEdit={() => void openSelectedRecipient()}
        onOpenRecipients={onOpenRecipients}
        recipientId={selectedId}
        onRecipientDisconnected={onRecipientDisconnected}
      />
      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {newRecipientOpen && (
        <RecipientNewModal
          onClose={() => setNewRecipientOpen(false)}
          onCreate={create}
          onExisting={select}
          existingActionLabel="Использовать данные"
        />
      )}
      {editingRecipient && (
        <RecipientEditModal
          recipient={editingRecipient}
          onClose={() => setEditingRecipient(null)}
          onSave={saveSelectedRecipient}
        />
      )}
    </>
  );
};
