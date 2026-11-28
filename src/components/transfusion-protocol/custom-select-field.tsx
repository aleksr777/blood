import { useState } from 'react';
import { DropdownField } from './dropdown-field';
import styles from './protocol-editor.module.css';

export type SelectOption = string | { value: string; label: string };

type Props = {
  name: string;
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  emptyLabel?: string;
  emptyDisplayLabel?: string;
  compact?: boolean;
  allowEmpty?: boolean;
  tone?: 'positive' | 'negative' | 'neutral';
};

export const CustomSelectField = ({
  name,
  label,
  options,
  value,
  onChange,
  emptyLabel = 'Не выбрано',
  emptyDisplayLabel,
  compact = false,
  allowEmpty = true,
  tone,
}: Props) => {
  const [open, setOpen] = useState(false);
  const allOptions = [
    ...(allowEmpty ? [{ value: '', label: emptyLabel }] : []),
    ...options.map((option) =>
      typeof option === 'string' ? { value: option, label: option } : option,
    ),
  ];
  const selectedLabel = allOptions.find((option) => option.value === value)?.label ?? value;
  const normalizedName = name.toLocaleLowerCase();
  const toneBloodGroupOptions = Boolean(tone && normalizedName.includes('abo'));
  const isBloodGroupField = normalizedName.includes('abo') || normalizedName.includes('rh');

  const select = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <DropdownField
      open={open}
      setOpen={setOpen}
      compact={compact}
      listboxLabel={label}
      control={
        <button
          type="button"
          name={name}
          data-blood-group={isBloodGroupField || undefined}
          className={[
            styles.customSelectControl,
            compact ? styles.customSelectControlCompact : '',
            tone === 'positive' ? styles.customSelectControlRhPositive : '',
            tone === 'negative' ? styles.customSelectControlRhNegative : '',
            tone === 'neutral' ? styles.customSelectControlNeutral : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-label={label}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <span
            className={[
              value ? styles.customSelectValue : styles.customSelectPlaceholder,
              value === '+' ? styles.customSelectPositive : '',
              value === '-' ? styles.customSelectNegative : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {value ? selectedLabel : (emptyDisplayLabel ?? emptyLabel)}
          </span>
          <span className={styles.customSelectArrow} aria-hidden="true">
            ▾
          </span>
        </button>
      }
    >
      {allOptions.map(({ value: option, label: optionLabel }) => (
        <button
          key={option || '__empty'}
          type="button"
          className={[
            styles.customSelectOption,
            option === '+' ? styles.customSelectOptionPositive : '',
            option === '-' ? styles.customSelectOptionNegative : '',
            option === 'Rh(+)' ? styles.customSelectOptionRhPositive : '',
            option === 'Rh(-)' ? styles.customSelectOptionRhNegative : '',
            option && toneBloodGroupOptions && tone === 'positive'
              ? styles.customSelectOptionTonePositive
              : '',
            option && toneBloodGroupOptions && tone === 'negative'
              ? styles.customSelectOptionToneNegative
              : '',
            option && toneBloodGroupOptions && tone === 'neutral'
              ? styles.customSelectOptionToneNeutral
              : '',
            !option && (isBloodGroupField || tone) ? styles.customSelectOptionNeutralEmpty : '',
          ]
            .filter(Boolean)
            .join(' ')}
          role="option"
          aria-selected={value === option}
          aria-label={option ? undefined : `Очистить поле: ${label}`}
          onClick={() => select(option)}
        >
          <span>{optionLabel}</span>
        </button>
      ))}
    </DropdownField>
  );
};
