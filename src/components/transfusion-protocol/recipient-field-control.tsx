import { RecipientDisconnectButton } from './recipient-disconnect-button';
import ui from '../../styles/ui';
import { FormInput } from '../form-input/form-input';
import styles from './recipient-field.module.css';

type Props = {
  recipientId: number;
  onRecipientDisconnected?: (recipientId: number) => void;
  value: string;
  hideInput: boolean;
  hasSelectedRecipient: boolean;
  loadingRecipient: boolean;
  onChange: (value: string) => void;
  onCreate: () => void;
  onEdit: () => void;
  onOpenRecipients: () => void;
};

export const RecipientFieldControl = ({
  recipientId,
  onRecipientDisconnected,
  value,
  hideInput,
  hasSelectedRecipient,
  loadingRecipient,
  onChange,
  onCreate,
  onEdit,
  onOpenRecipients,
}: Props) => (
  <div className={`${styles.control} ${hideInput ? styles.controlWithoutInput : ''}`}>
    {!hideInput && (
      <FormInput
        name="recipientName"
        aria-label="Фамилия, имя, отчество реципиента"
        value={value}
        placeholder="Фамилия, имя, отчество реципиента"
        onChange={(event) => onChange(event.target.value)}
      />
    )}
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.primary}
        disabled={loadingRecipient}
        onClick={hasSelectedRecipient ? onEdit : onCreate}
      >
        {hasSelectedRecipient ? 'Редактировать данные реципиента' : 'Новый реципиент'}
      </button>
      <button
        type="button"
        className={`${ui.secondaryButton} ${ui.toolbarButton} secondary-button`}
        onClick={onOpenRecipients}
      >
        База данных реципиентов
      </button>
      {hasSelectedRecipient && onRecipientDisconnected && (
        <RecipientDisconnectButton
          recipientId={recipientId}
          onDisconnected={onRecipientDisconnected}
        />
      )}
    </div>
  </div>
);
