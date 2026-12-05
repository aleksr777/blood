import { RecipientActionButton, type RecipientMatchAction } from './recipient-action-button';
import type { RecipientRecord } from '../../storage/repositories/recipients';
import { formatAlloimmuneAntibodies, formatRecipientAntigens } from './recipient-examination-model';
import styles from './recipient-field.module.css';

const TEXT_DETAILS = [
  ['recipientAbo', 'Группа крови AB0'],
  ['recipientRh', 'Резус-принадлежность'],
  ['previousTransfusions', 'Трансфузии в анамнезе'],
  ['previousReactions', 'Реакции и осложнения'],
  ['individualSelectionHistory', 'Индивидуальный подбор'],
] as const;

type Props = {
  recipient: RecipientRecord;
  expanded: boolean;
  action: RecipientMatchAction;
  disabled?: boolean;
  onToggle: () => void;
  onUse: () => void;
};

export const RecipientExistingCard = ({
  recipient,
  expanded,
  action,
  disabled = false,
  onToggle,
  onUse,
}: Props) => {
  const antigenValue = formatRecipientAntigens(recipient.profile);
  const antibodyValue = formatAlloimmuneAntibodies(recipient.profile);
  const details = [
    ...TEXT_DETAILS.flatMap(([name, label]) => {
      const value = recipient.profile[name];
      return value ? [{ name, label, value }] : [];
    }),
    ...(antigenValue ? [{ name: 'antigens', label: 'Антигены', value: antigenValue }] : []),
    ...(antibodyValue
      ? [{ name: 'antibodies', label: 'Аллоиммунные антитела', value: antibodyValue }]
      : []),
  ];

  return (
    <div className={styles.existingCard}>
      <div className={styles.existingTitle}>Карточка № {recipient.id}</div>
      <div className={styles.existingName}>{recipient.fullName}</div>
      <div className={styles.existingMeta}>Сохранённых бланков: {recipient.protocolCount}</div>

      {expanded && (
        <div className={styles.existingDetails}>
          {details.length === 0 ? (
            <div className={styles.empty}>Сохранённых данных реципиента пока нет.</div>
          ) : (
            details.map(({ name, label, value }) => (
              <div key={name} className={styles.existingDetail}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))
          )}
        </div>
      )}

      <div className={styles.existingActions}>
        <button type="button" className={styles.secondary} disabled={disabled} onClick={onToggle}>
          {expanded ? 'Скрыть данные' : 'Посмотреть данные'}
        </button>
        <RecipientActionButton action={action} disabled={disabled} onClick={onUse} />
      </div>
    </div>
  );
};
