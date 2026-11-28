import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { TemporalInput } from './temporal-input';
import { browserInputHintsOff } from './browser-input-hints';

export const TEXT_INPUT_MAX_LENGTH = 255;
export const TEXTAREA_MAX_LENGTH = 2000;

const textTypes = new Set(['text', 'search', 'email', 'tel', 'url', 'password']);

type FormInputProps = ComponentPropsWithoutRef<'input'> & {
  onValueChange?: (value: string) => void;
  showToday?: boolean;
};

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ type = 'text', maxLength, onValueChange, showToday, ...props }, ref) => {
    if (type === 'date' || type === 'time') {
      return (
        <TemporalInput
          {...props}
          ref={ref}
          type={type === 'date' ? 'date' : 'time'}
          onValueChange={onValueChange}
          showToday={showToday}
        />
      );
    }
    return (
      <input
        {...props}
        {...browserInputHintsOff}
        ref={ref}
        type={type}
        spellCheck={props.spellCheck ?? (type === 'text' || type === 'search')}
        maxLength={maxLength ?? (textTypes.has(type) ? TEXT_INPUT_MAX_LENGTH : undefined)}
      />
    );
  },
);
FormInput.displayName = 'FormInput';

export const FormCheckbox = forwardRef<
  HTMLInputElement,
  Omit<ComponentPropsWithoutRef<'input'>, 'type'>
>((props, ref) => <FormInput {...props} ref={ref} type="checkbox" />);
FormCheckbox.displayName = 'FormCheckbox';

export const FormTextarea = forwardRef<HTMLTextAreaElement, ComponentPropsWithoutRef<'textarea'>>(
  ({ maxLength = TEXTAREA_MAX_LENGTH, ...props }, ref) => (
    <textarea
      {...props}
      {...browserInputHintsOff}
      ref={ref}
      spellCheck={props.spellCheck ?? true}
      maxLength={maxLength}
    />
  ),
);
FormTextarea.displayName = 'FormTextarea';
