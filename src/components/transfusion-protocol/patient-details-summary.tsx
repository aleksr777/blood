import type { RecipientRecord } from '../../storage/repositories/recipients';
import { formatRecipientAge } from './recipient-demographics';
import { RecipientField } from './recipient-field';
import { hasSelectedRecipient } from './recipient-selection';
import { formatDate, type ProtocolValues } from './protocol-types';
import styles from './patient-details-fields.module.css';

type Props = {
  values: ProtocolValues;
  savedDocument: boolean;
  archivedAge: string;
  ageReferenceDate?: string;
  onOpenRecipients?: () => void;
  onRecipientDisconnected?: (recipientId: number) => void;
  onSelectRecipient?: (recipient: RecipientRecord) => void | boolean | Promise<void | boolean>;
};

export const PatientDetailsSummary = ({
  values,
  savedDocument,
  archivedAge,
  ageReferenceDate,
  onOpenRecipients,
  onSelectRecipient,
  onRecipientDisconnected,
}: Props) => {
  const canSelect = !savedDocument && onOpenRecipients && onSelectRecipient;
  const age = savedDocument
    ? archivedAge || values.recipientAge
    : formatRecipientAge(values.recipientBirthDate, ageReferenceDate);
  const details = [
    ['Фамилия, имя, отчество', values.recipientName, true],
    ['Дата рождения', formatDate(values.recipientBirthDate), false],
    ['Возраст', age, false],
    ['Пол', values.recipientSex, false],
    ['№ медицинской карты', values.medicalRecordNumber, false],
    ['Отделение', values.department, false],
    ['Диагноз', values.diagnosis, true],
  ] as const;

  return (
    <fieldset className={styles.group}>
      <legend>Реципиент</legend>
      {!savedDocument && !hasSelectedRecipient(values.recipientId) ? (
        <p className={styles.selectionNotice} role="status">
          Выберите реципиента из списка или создайте нового.
        </p>
      ) : (
        <dl className={styles.summary}>
          {details.map(([label, value, wide]) => (
            <div key={label} className={`${styles.summaryItem} ${wide ? styles.summaryWide : ''}`}>
              <dt>{label}</dt>
              <dd>{value?.trim() || '—'}</dd>
            </div>
          ))}
        </dl>
      )}
      {canSelect && (
        <RecipientField
          value={values.recipientName ?? ''}
          recipientId={values.recipientId}
          hideInput
          onChange={() => undefined}
          onOpenRecipients={onOpenRecipients}
          onSelectRecipient={onSelectRecipient}
          onRecipientDisconnected={onRecipientDisconnected}
        />
      )}
    </fieldset>
  );
};
