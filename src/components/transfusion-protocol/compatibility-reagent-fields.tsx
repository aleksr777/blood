import { FormInput } from '../form-input/form-input';
import { WarningNotice } from '../warning-notice/warning-notice';
import { getReagentExpirationWarning, REAGENTS } from './reagent-defaults';
import { ProtocolFieldControl } from './protocol-field-control';
import type { ProtocolValues } from './protocol-types';
import styles from './compatibility-tests-fields.module.css';

type Props = {
  reagent: (typeof REAGENTS)[number];
  values: ProtocolValues;
  savedDocument: boolean;
  onChange: (name: string, value: string, previousOptionValue?: string) => void;
};

export const CompatibilityReagentFields = ({ reagent, values, savedDocument, onChange }: Props) => {
  const expirationWarning = savedDocument
    ? ''
    : getReagentExpirationWarning(reagent.title, values[reagent.expiration]);

  return (
    <fieldset className={styles.reagentGroup}>
      <legend>{reagent.title}</legend>
      <div className={styles.reagentGrid}>
        <ProtocolFieldControl
          field={{ name: reagent.series, label: 'Серия' }}
          value={values[reagent.series] ?? ''}
          onChange={onChange}
        />
        <label>
          <span>Годен до</span>
          <FormInput
            type="date"
            showToday={false}
            name={reagent.expiration}
            value={values[reagent.expiration] ?? ''}
            onValueChange={(next) => onChange(reagent.expiration, next)}
          />
        </label>
        <ProtocolFieldControl
          field={{ name: reagent.manufacturer, label: 'Производитель (коротко)' }}
          value={values[reagent.manufacturer] ?? ''}
          onChange={onChange}
        />
      </div>
      <WarningNotice
        className={styles.reagentWarning}
        message={expirationWarning ? `Внимание: ${expirationWarning}.` : ''}
      />
    </fieldset>
  );
};
