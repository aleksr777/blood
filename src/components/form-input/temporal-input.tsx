import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { browserInputHintsOff } from './browser-input-hints';
import { handleSeparatorKey, nextCaretPosition } from './temporal-input-edit';
import { TemporalInputAccessories, type TemporalInputProps } from './temporal-input-controls';
import {
  formatDateInput,
  formatTemporalDraft,
  parseDateInput,
  parseTimeInput,
} from './temporal-value';
import styles from './temporal-input.module.css';

export const TemporalInput = forwardRef<HTMLInputElement, TemporalInputProps>(
  (
    {
      type,
      value,
      defaultValue,
      onValueChange,
      showToday,
      readOnly,
      disabled,
      onFocus,
      onBlur,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const pendingCaret = useRef<number | null>(null);
    const [localValue, setLocalValue] = useState(String(defaultValue ?? ''));
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState('');
    const committed = value === undefined ? localValue : String(value);
    const display = type === 'date' ? formatDateInput(committed) : committed;
    useImperativeHandle(ref, () => inputRef.current!, []);

    useLayoutEffect(() => {
      if (pendingCaret.current === null) return;
      inputRef.current?.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }, [draft]);

    const publish = (next: string) => {
      if (disabled || readOnly || next === committed) return;
      if (value === undefined) setLocalValue(next);
      onValueChange?.(next);
    };

    const choose = (next: string) => {
      setDraft(type === 'date' ? formatDateInput(next) : next);
      publish(next);
    };

    const edit = (raw: string, caret: number) => {
      const next = formatTemporalDraft(type, raw);
      pendingCaret.current = nextCaretPosition(raw, caret, next);
      setDraft(next);
      const parsed = type === 'date' ? parseDateInput(next) : parseTimeInput(next);
      if (parsed !== null) publish(parsed);
    };

    return (
      <span className={`${styles.control} ${type === 'time' ? styles.timeControl : ''}`}>
        <input
          {...props}
          {...browserInputHintsOff}
          ref={inputRef}
          type="text"
          spellCheck={false}
          inputMode="numeric"
          placeholder={type === 'date' ? '--.--.----' : '--:--'}
          maxLength={type === 'date' ? 10 : 5}
          className={props.className}
          value={editing ? draft : display}
          readOnly={readOnly}
          disabled={disabled}
          onFocus={(event) => {
            setDraft(display);
            setEditing(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setEditing(false);
            onBlur?.(event);
          }}
          onChange={(event) => {
            edit(event.target.value, event.target.selectionStart ?? event.target.value.length);
          }}
          onKeyDown={(event) => {
            handleSeparatorKey(event, type, edit);
            if (event.key === 'Escape') {
              setEditing(false);
              event.currentTarget.blur();
            }
            onKeyDown?.(event);
          }}
        />
        {!readOnly && (
          <TemporalInputAccessories
            type={type}
            disabled={disabled}
            value={committed}
            showToday={showToday}
            onChange={choose}
            onClear={() => {
              inputRef.current?.focus();
              choose('');
            }}
          />
        )}
      </span>
    );
  },
);
TemporalInput.displayName = 'TemporalInput';
