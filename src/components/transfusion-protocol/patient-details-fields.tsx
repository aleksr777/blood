import type { RecipientRecord } from '../../storage/repositories/recipients';
import { FormInput } from '../form-input/form-input';
import { PatientDetailsControls } from './patient-details-controls';
import { PatientDetailsSummary } from './patient-details-summary';
import { RecipientField } from './recipient-field';
import { hasSelectedRecipient } from './recipient-selection';
import type { ProtocolValues } from './protocol-types';
import styles from './patient-details-fields.module.css';

type Props = {
  values: ProtocolValues;
  onChange: (values: ProtocolValues) => void;
  savedDocument?: boolean;
  archivedAge?: string;
  ageReferenceDate?: string;
  nameLabel?: string;
  requireSelection?: boolean;
  displayOnly?: boolean;
  onOpenRecipients?: () => void;
  onRecipientDisconnected?: (recipientId: number) => void;
  onSelectRecipient?: (recipient: RecipientRecord) => void | boolean | Promise<void | boolean>;
};

export const PatientDetailsFields = ({
  values,
  onChange,
  savedDocument = false,
  archivedAge = '',
  ageReferenceDate,
  nameLabel = 'Фамилия, имя, отчество реципиента',
  requireSelection = false,
  displayOnly = false,
  onOpenRecipients,
  onSelectRecipient,
  onRecipientDisconnected,
}: Props) => {
  if (displayOnly) {
    return (
      <PatientDetailsSummary
        values={values}
        savedDocument={savedDocument}
        archivedAge={archivedAge}
        ageReferenceDate={ageReferenceDate}
        onOpenRecipients={onOpenRecipients}
        onSelectRecipient={onSelectRecipient}
        onRecipientDisconnected={onRecipientDisconnected}
      />
    );
  }
  const needsRecipient = requireSelection && !hasSelectedRecipient(values.recipientId);
  const change = (name: string, value: string) => {
    if (!needsRecipient) onChange({ [name]: value });
  };
  const canSelectRecipient = !savedDocument && onOpenRecipients && onSelectRecipient;

  return (
    <fieldset className={styles.group}>
      <legend>Реципиент</legend>
      <div className={styles.grid}>
        {canSelectRecipient || needsRecipient ? (
          <div className={styles.name}>
            <div className={styles.fieldLabel}>{nameLabel}</div>
            {needsRecipient && (
              <p className={styles.selectionNotice} role="status">
                Выберите реципиента из списка или создайте нового, чтобы заполнить его данные.
              </p>
            )}
            {canSelectRecipient && (
              <RecipientField
                value={values.recipientName ?? ''}
                recipientId={values.recipientId}
                hideInput={needsRecipient}
                onChange={(value) => change('recipientName', value)}
                onOpenRecipients={onOpenRecipients}
                onSelectRecipient={onSelectRecipient}
                onRecipientDisconnected={onRecipientDisconnected}
              />
            )}
          </div>
        ) : (
          <label className={styles.name}>
            <span>{nameLabel}</span>
            <FormInput
              name="recipientName"
              value={values.recipientName ?? ''}
              readOnly={savedDocument}
              onChange={(event) => change('recipientName', event.target.value)}
            />
          </label>
        )}
        <PatientDetailsControls
          values={values}
          onChange={change}
          savedDocument={savedDocument}
          archivedAge={archivedAge}
          ageReferenceDate={ageReferenceDate}
          disabled={needsRecipient}
        />
      </div>
    </fieldset>
  );
};
