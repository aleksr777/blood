import { useEffect, useState } from 'react';
import { FormInput } from '../form-input/form-input';
import { RadioOption } from '../radio-option/radio-option';
import { obstetricCountLabel, OBSTETRIC_UNKNOWN } from './obstetric-history';
import { obstetricCountForm } from './obstetric-count-forms';
import styles from './recipient-history-fields.module.css';

type Props = {
  name: string;
  label: string;
  value: string;
  rememberedCount?: string;
  maximum: number;
  onChange: (value: string, rememberedCount?: string) => void;
};

export const ObstetricCountField = ({
  name,
  label,
  value,
  rememberedCount = '',
  maximum,
  onChange,
}: Props) => {
  const [editingCount, setEditingCount] = useState(false);
  const selected = obstetricCountLabel(value);
  const hasCount = /^\d+$/.test(value) && Number(value) > 0;
  const preservedCount = hasCount ? value : rememberedCount;
  const countSelected = hasCount || editingCount;
  const countUnit = hasCount ? obstetricCountForm(name, value) : '';

  useEffect(() => {
    if (value) setEditingCount(false);
  }, [value]);

  const select = (next: string) => {
    setEditingCount(false);
    onChange(next, preservedCount || undefined);
  };

  return (
    <div className={styles.countField}>
      <div className={styles.countLabel}>{label}</div>
      <div className={styles.countOptions}>
        <RadioOption
          name={name}
          checked={selected === OBSTETRIC_UNKNOWN && !editingCount}
          onChange={(checked) => select(checked ? OBSTETRIC_UNKNOWN : '')}
        >
          Не известно
        </RadioOption>
        <RadioOption
          name={name}
          checked={selected === 'Не было' && !editingCount}
          onChange={(checked) => select(checked ? '0' : '')}
        >
          Не было
        </RadioOption>
        <div className={styles.countQuantity}>
          <RadioOption
            name={name}
            checked={countSelected}
            onChange={(checked) => {
              if (!checked) {
                select('');
              } else if (/^[1-9]\d*$/.test(preservedCount) && Number(preservedCount) <= maximum) {
                select(preservedCount);
              } else {
                setEditingCount(true);
                onChange('');
              }
            }}
          >
            Было:
          </RadioOption>
          <FormInput
            name={`${name}Quantity`}
            aria-label={`Было: ${label}`}
            type="number"
            inputMode="numeric"
            min={1}
            max={maximum}
            step={1}
            disabled={!countSelected}
            value={editingCount && !hasCount ? '' : preservedCount}
            onKeyDown={(event) => {
              if (
                !event.ctrlKey &&
                !event.metaKey &&
                ['e', 'E', '+', '-', '.', ','].includes(event.key)
              )
                event.preventDefault();
            }}
            onChange={(event) => {
              const next = event.target.value;
              if (next === '') {
                setEditingCount(true);
                onChange('', '');
              } else if (/^[1-9]\d?$/.test(next) && Number(next) <= maximum) {
                onChange(next);
              }
            }}
          />
          {countUnit && <span className={styles.countUnit}>{countUnit}</span>}
        </div>
      </div>
    </div>
  );
};
