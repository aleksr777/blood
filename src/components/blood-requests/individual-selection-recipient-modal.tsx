import type { ReactNode } from 'react';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import Modal from '../modal/modal';
import { PatientDetailsFields } from '../transfusion-protocol/patient-details-fields';
import { hasSelectedRecipient } from '../transfusion-protocol/recipient-selection';
import type { ProtocolValues } from '../transfusion-protocol/protocol-types';
import styles from './individual-selection-recipient-modal.module.css';

type Props = {
  savedDocument?: boolean;
  values: ProtocolValues;
  onRecipientChange: (values: ProtocolValues) => void | Promise<void>;
  onOpenRecipients: () => void;
  onRecipientDisconnected?: (recipientId: number) => void;
  onSelectRecipient: (recipient: RecipientRecord) => void | boolean | Promise<void | boolean>;
  onClose: () => void;
  topContent?: ReactNode;
  children?: ReactNode;
};

export const IndividualSelectionRecipientModal = ({
  savedDocument = false,
  values,
  onRecipientChange,
  onOpenRecipients,
  onSelectRecipient,
  onRecipientDisconnected,
  onClose,
  topContent,
  children,
}: Props) => (
  <Modal title="Данные реципиента" onClose={onClose} className={styles.modal}>
    {hasSelectedRecipient(values.recipientId) && topContent && (
      <div className={styles.topContent}>{topContent}</div>
    )}
    <PatientDetailsFields
      displayOnly
      requireSelection
      savedDocument={savedDocument}
      values={values}
      onChange={(changes) => void onRecipientChange(changes)}
      onOpenRecipients={onOpenRecipients}
      onSelectRecipient={onSelectRecipient}
      onRecipientDisconnected={onRecipientDisconnected}
    />
    {hasSelectedRecipient(values.recipientId) && children && (
      <div className={styles.examination}>{children}</div>
    )}
  </Modal>
);
