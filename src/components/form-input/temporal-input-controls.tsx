import { DatePicker } from './date-picker';
import { TimePicker } from './time-picker';
import type { ComponentPropsWithoutRef } from 'react';
import styles from './temporal-input.module.css';

type TemporalType = 'date' | 'time';
export type TemporalInputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'onChange'> & {
  type: TemporalType;
  onValueChange?: (value: string) => void;
  showToday?: boolean;
};

const TemporalClearButton = ({
  type,
  disabled,
  onClear,
}: {
  type: TemporalType;
  disabled?: boolean;
  onClear: () => void;
}) => (
  <button
    type="button"
    className={styles.clear}
    aria-label={type === 'date' ? 'Очистить дату' : 'Очистить время'}
    title={type === 'date' ? 'Очистить дату' : 'Очистить время'}
    disabled={disabled}
    onClick={(event) => {
      event.preventDefault();
      event.stopPropagation();
      onClear();
    }}
  >
    <span aria-hidden="true">×</span>
  </button>
);

export const TemporalInputAccessories = ({
  type,
  disabled,
  value,
  showToday,
  onChange,
  onClear,
}: {
  type: TemporalType;
  disabled?: boolean;
  value: string;
  showToday?: boolean;
  onChange: (value: string) => void;
  onClear: () => void;
}) => (
  <>
    {type === 'date' ? (
      <DatePicker disabled={disabled} value={value} onChange={onChange} showToday={showToday} />
    ) : (
      <TimePicker disabled={disabled} getValue={() => value} onChange={onChange} />
    )}
    <TemporalClearButton type={type} disabled={disabled} onClear={onClear} />
  </>
);
