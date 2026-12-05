import { RecipientActionButton } from './recipient-action-button';
import { useRef, useState } from 'react';
import { disconnectCurrentRecipientFromCurrentForms } from '../../storage/repositories/recipient-deletion';
import styles from './recipient-field.module.css';

type Props = {
  recipientId: number;
  onDisconnected: (recipientId: number) => void;
};

export const RecipientDisconnectButton = ({ recipientId, onDisconnected }: Props) => {
  const onDisconnectedRef = useRef(onDisconnected);
  onDisconnectedRef.current = onDisconnected;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const disconnect = async () => {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      const result = await disconnectCurrentRecipientFromCurrentForms(recipientId);
      if (result.disconnected) onDisconnectedRef.current(recipientId);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Не удалось отменить выбор реципиента.');
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <RecipientActionButton
        action="disconnect"
        disabled={pending}
        onClick={() => void disconnect()}
      />
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </>
  );
};
