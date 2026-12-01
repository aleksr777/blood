import { RadioOption } from '../radio-option/radio-option';
import { useEffect } from 'react';
import { useSavedDocumentScope } from '../saved-document/saved-document-scope';
import { WarningNotice } from '../warning-notice/warning-notice';
import { getCompatibilityDangerWarning } from './compatibility-validation';
import { DEFAULT_RESULTS, RADIO_GROUPS } from './compatibility-options';
import { REAGENTS } from './reagent-defaults';
import { CompatibilityReagentFields } from './compatibility-reagent-fields';
import { updateReagentManufacturerFields } from './reagent-manufacturer-values';
import type { ProtocolValues } from './protocol-types';
import styles from './compatibility-tests-fields.module.css';
type Props = {
  applyDefaults?: boolean;
  values: ProtocolValues;
  onChange: (values: ProtocolValues) => void;
};
export const CompatibilityTestsFields = ({ values, onChange, applyDefaults = true }: Props) => {
  const savedDocument = useSavedDocumentScope();
  const change = (name: string, value: string, previousOptionValue?: string) => {
    const sharedOptionEdit =
      previousOptionValue !== undefined &&
      REAGENTS.some(({ manufacturer }) => manufacturer === name);
    onChange(
      sharedOptionEdit
        ? updateReagentManufacturerFields(values, previousOptionValue, value)
        : { [name]: value },
    );
  };
  const compatibilityDangerWarning = getCompatibilityDangerWarning(values);
  const isErythrocytes = values.componentGroup === 'erythrocytes';

  useEffect(() => {
    if (!applyDefaults) return;
    const missingDefaults = Object.fromEntries(
      Object.entries(DEFAULT_RESULTS).filter(
        ([name]) => values[name] === undefined && (name !== 'planeTestResult' || isErythrocytes),
      ),
    );

    if (Object.keys(missingDefaults).length > 0) {
      onChange(missingDefaults);
    }
  }, [onChange, values, applyDefaults, isErythrocytes]);

  return (
    <div className={styles.root}>
      <div className={styles.reagentList}>
        {REAGENTS.map((reagent) => (
          <CompatibilityReagentFields
            key={reagent.series}
            reagent={reagent}
            values={values}
            savedDocument={savedDocument}
            onChange={change}
          />
        ))}
      </div>

      <WarningNotice message={compatibilityDangerWarning} danger />

      <div className={styles.results}>
        {RADIO_GROUPS.map((group) => {
          if (group.name === 'planeTestResult' && !isErythrocytes) return null;
          const selected =
            values[group.name] ??
            (applyDefaults ? DEFAULT_RESULTS[group.name as keyof typeof DEFAULT_RESULTS] : '');
          const disabled = group.name === 'confirmedDonorAboResult' && !isErythrocytes;

          return (
            <fieldset
              key={group.name}
              className={styles.resultGroup}
              disabled={disabled}
              aria-disabled={disabled}
            >
              <legend>{group.label}</legend>
              <div className={styles.options}>
                {group.options.map((option) => (
                  <RadioOption
                    key={option}
                    className={styles.option}
                    name={group.name}
                    checked={selected === option}
                    onChange={(checked) => change(group.name, checked ? option : '')}
                  >
                    <span
                      className={
                        option === 'Не подтверждено' && selected === option
                          ? styles.dangerOptionText
                          : undefined
                      }
                    >
                      {option}
                    </span>
                  </RadioOption>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>
    </div>
  );
};
