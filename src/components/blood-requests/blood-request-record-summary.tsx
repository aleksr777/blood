import type { BloodRequestRecord } from '../../storage/repositories/recipients';
import { savedRecordDateTime } from '../saved-document/archive-record-date-time';
import { savedDocumentTitle } from '../saved-document/saved-document-title';
import styles from '../record-summary/record-summary.module.css';

export const BloodRequestRecordSummary = ({ record }: { record: BloodRequestRecord }) => {
  const savedAt = savedRecordDateTime(record);
  const component = record.values.requiredComponent;
  const componentName = typeof component === 'string' ? component.trim() : '';

  return (
    <span className={styles.content}>
      <span className={styles.topLine}>
        <strong>{savedDocumentTitle(record.kind, {})}</strong>
        {savedAt ? (
          <span>
            <time dateTime={savedAt.value} aria-label={`Сохранён: ${savedAt.label}`}>
              {savedAt.label}
            </time>
          </span>
        ) : (
          <span>Дата сохранения не указана</span>
        )}
      </span>
      <span className={styles.components}>
        <span className={styles.details}>{componentName || 'Требуемый компонент не указан'}</span>
      </span>
    </span>
  );
};
