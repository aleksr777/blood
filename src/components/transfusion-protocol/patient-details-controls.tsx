import { FormInput, FormTextarea } from '../form-input/form-input';
import { RadioOption } from '../radio-option/radio-option';
import { DepartmentField } from './department-field';
import { formatRecipientAge } from './recipient-demographics';
import type { ProtocolValues } from './protocol-types';
import styles from './patient-details-fields.module.css';

type Props = {
  values: ProtocolValues;
  onChange: (name: string, value: string) => void;
  savedDocument: boolean;
  archivedAge: string;
  ageReferenceDate?: string;
  disabled: boolean;
};

export const PatientDetailsControls = ({
  values,
  onChange,
  savedDocument,
  archivedAge,
  ageReferenceDate,
  disabled,
}: Props) => {
  const age = savedDocument
    ? archivedAge || values.recipientAge
    : formatRecipientAge(values.recipientBirthDate, ageReferenceDate);

  return (
    <fieldset className={styles.patientFields} disabled={disabled}>
      <label>
        <span>Дата рождения</span>
        <FormInput
          name="recipientBirthDate"
          type="date"
          showToday={false}
          value={values.recipientBirthDate ?? ''}
          readOnly={savedDocument}
          onValueChange={(next) => onChange('recipientBirthDate', next)}
        />
      </label>
      <div>
        <div className={styles.fieldLabel}>Возраст</div>
        <div className={styles.calculatedValue}>{disabled ? '—' : age || '—'}</div>
      </div>
      <fieldset className={styles.sex}>
        <legend className={styles.fieldLabel}>Пол</legend>
        <div className={styles.sexOptions}>
          {['Мужской', 'Женский'].map((option) => (
            <RadioOption
              key={option}
              name="recipientSex"
              className={styles.sexOption}
              checked={values.recipientSex === option}
              onChange={(checked) => onChange('recipientSex', checked ? option : '')}
            >
              {option}
            </RadioOption>
          ))}
        </div>
      </fieldset>
      <div className={styles.details}>
        <label>
          <span>№ медицинской карты</span>
          <FormInput
            name="medicalRecordNumber"
            value={values.medicalRecordNumber ?? ''}
            readOnly={savedDocument}
            onChange={(event) => onChange('medicalRecordNumber', event.target.value)}
          />
        </label>
        <div>
          <div className={styles.fieldLabel}>Отделение</div>
          <DepartmentField
            value={values.department ?? ''}
            onChange={(value) => onChange('department', value)}
          />
        </div>
      </div>
      <label className={styles.diagnosis}>
        <span>Диагноз</span>
        <FormTextarea
          name="diagnosis"
          value={values.diagnosis ?? ''}
          onChange={(event) => onChange('diagnosis', event.target.value)}
        />
      </label>
    </fieldset>
  );
};
