import { FormInput, FormTextarea } from '../form-input/form-input';
import { CustomSelectField } from './custom-select-field';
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
      <div className={styles.sex}>
        <div className={styles.fieldLabel}>Пол</div>
        <CustomSelectField
          name="recipientSex"
          label="Пол"
          options={['Мужской', 'Женский']}
          value={values.recipientSex ?? ''}
          emptyLabel="Не указано"
          onChange={(value) => onChange('recipientSex', value)}
        />
      </div>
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
