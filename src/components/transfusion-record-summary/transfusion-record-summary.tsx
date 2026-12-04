import { formatDate } from '../transfusion-protocol/protocol-types';
import { isClockTime, isIsoDate } from '../../domain/date-time';
import styles from '../record-summary/record-summary.module.css';

export const TransfusionRecordSummary = ({ values }: { values: Record<string, string> }) => {
  const date = isIsoDate(values.transfusionDate) ? values.transfusionDate : '';
  const time = [values.startTime, values.endTime].find((value) => isClockTime(value));
  const dateTime = date
    ? `${formatDate(date)} ${time || 'Время не указано'}`
    : 'Дата и время трансфузии не указаны';
  const details = [
    values.amountMl?.trim() ? `${values.amountMl.trim()} мл` : '',
    values.componentUnitNumber?.trim() ? `№ ${values.componentUnitNumber.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <span className={styles.content}>
      <span className={styles.topLine}>
        <strong>{values.componentName?.trim() || 'Компонент не указан'}</strong>
        <span>{dateTime}</span>
      </span>
      {details && <span className={styles.details}>{details}</span>}
    </span>
  );
};
