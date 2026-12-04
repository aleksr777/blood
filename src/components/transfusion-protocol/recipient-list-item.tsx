import { AnimatedReveal } from '../animated-reveal/animated-reveal';
import { useState } from 'react';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import styles from './recipient-database.module.css';

type Props = {
  recipient: RecipientRecord;
  selected: boolean;
  current: boolean;
  onSelect: (recipient: RecipientRecord) => void;
  onUseRecipient?: (recipient: RecipientRecord) => boolean | Promise<boolean>;
  onDisconnectRecipient?: (recipient: RecipientRecord) => void | Promise<void>;
};

export const RecipientListItem = ({
  recipient,
  selected,
  current,
  onSelect,
  onUseRecipient,
  onDisconnectRecipient,
}: Props) => {
  const onAction = current ? onDisconnectRecipient : onUseRecipient;
  const [selectionError, setSelectionError] = useState('');

  const selectAsCurrent = async () => {
    setSelectionError('');
    try {
      if ((await onUseRecipient?.(recipient)) === false)
        setSelectionError('Не удалось выбрать реципиента. Повторите попытку.');
    } catch (error) {
      console.error('Не удалось выбрать реципиента:', error);
      setSelectionError('Не удалось выбрать реципиента. Повторите попытку.');
    }
  };

  return (
    <div className={styles.person} data-recipient-id={recipient.id} data-selected={selected}>
      <button
        type="button"
        className={styles.personSelect}
        aria-pressed={selected}
        onClick={() => {
          setSelectionError('');
          onSelect(recipient);
        }}
      >
        <span className={styles.personName}>{recipient.fullName}</span>
        <span className={styles.meta}>
          Протоколов: {recipient.protocolCount} · листов регистрации: {recipient.registrationCount}{' '}
          · направлений: {recipient.individualSelectionDirectionCount} · заявок:{' '}
          {recipient.componentRequestCount}
        </span>
      </button>
      {onAction && (
        <AnimatedReveal open={selected}>
          <div className={styles.personActions}>
            <button
              type="button"
              className={current ? styles.cancelSelection : styles.action}
              onClick={() => {
                if (current) void onDisconnectRecipient?.(recipient);
                else void selectAsCurrent();
              }}
            >
              {current ? 'Отменить выбор' : 'Выбрать'}
            </button>
          </div>
        </AnimatedReveal>
      )}
      {selectionError && (
        <p className={styles.selectionError} role="alert">
          {selectionError}
        </p>
      )}
    </div>
  );
};
