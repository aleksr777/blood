import { useState } from 'react';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import Modal from '../modal/modal';
import { RecipientDataForm } from './recipient-data-form';
import type { ProtocolValues } from './protocol-types';
import styles from './recipient-edit-modal.module.css';
import { isStringRecord, useSessionState } from '../workspace-session/use-session-state';

type Props = {
  recipient: RecipientRecord;
  onClose: () => void;
  onSave: (values: ProtocolValues) => Promise<void>;
};

export const RecipientEditModal = ({ recipient, onClose, onSave }: Props) => {
  const sessionKey = `blood:ui:recipient-edit:${window.location.hash}:${recipient.id}`;
  const [values, setValues] = useSessionState<ProtocolValues>(
    sessionKey,
    { ...recipient.profile, recipientName: recipient.fullName },
    isStringRecord,
  );
  const close = () => {
    window.sessionStorage.removeItem(sessionKey);
    onClose();
  };
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const changeValues = (nextValues: ProtocolValues) =>
    setValues((current) => ({ ...current, ...nextValues }));

  const save = async () => {
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      await onSave(values);
      close();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Не удалось сохранить данные.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Данные реципиента" onClose={close} className={styles.modal} dismissible={!saving}>
      <RecipientDataForm
        values={values}
        onChange={changeValues}
        onSubmit={() => void save()}
        busy={saving}
        error={error}
        submitLabel="Сохранить"
        pendingLabel="Сохранение..."
      />
    </Modal>
  );
};
