import type { ProtocolRecord, RegistrationRecord } from '../../storage/repositories/recipients';
import { parseRegistrationTransfusionRows } from './registration-transfusion-table';
import { savedRecordDateTime } from '../saved-document/archive-record-date-time';
import summary from '../record-summary/record-summary.module.css';

export const RegistrationRecordSummary = ({
  record,
  protocols,
}: {
  record: RegistrationRecord;
  protocols: ProtocolRecord[];
}) => {
  const savedAt = savedRecordDateTime(record);
  const rows = parseRegistrationTransfusionRows(record.values);
  const linkedProtocols = new Map(
    protocols
      .filter(({ recipientId }) => recipientId === record.recipientId)
      .map((item) => [item.id, item.values]),
  );

  return (
    <span className={summary.content}>
      <span className={summary.topLine}>
        <strong>Лист регистрации трансфузий</strong>
        <span>
          {savedAt ? (
            <time dateTime={savedAt.value} aria-label={`Сохранён: ${savedAt.label}`}>
              {savedAt.label}
            </time>
          ) : (
            'Дата сохранения не указана'
          )}
        </span>
      </span>
      {rows.length ? (
        <span className={summary.components}>
          {rows.map((row, index) => {
            const linked = linkedProtocols.get(row.protocolId);
            const name = row.componentName.trim() || linked?.componentName?.trim();
            const unit = row.componentUnitNumber?.trim() || linked?.componentUnitNumber?.trim();
            return (
              <span key={`${row.protocolId}:${index}`} className={summary.component}>
                <span className={summary.details}>{name || 'Компонент не указан'}</span>
                <span className={summary.details}>
                  {unit ? `№ ${unit}` : 'Номер гемакона не указан'}
                </span>
              </span>
            );
          })}
        </span>
      ) : (
        <span className={summary.details}>Трансфузии не указаны.</span>
      )}
    </span>
  );
};
