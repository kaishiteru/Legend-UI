import { WarningCircle } from '@phosphor-icons/react';
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cx } from './cx';

export function FieldMessage({ id, hint, error }: { id: string; hint?: ReactNode; error?: ReactNode }) {
  if (error) {
    return (
      <p id={id} className="lgd-field__error">
        <WarningCircle aria-hidden="true" weight="fill" />
        <span>{error}</span>
      </p>
    );
  }
  return hint ? (
    <p id={id} className="lgd-field__hint">
      {hint}
    </p>
  ) : null;
}

/**
 * @purpose A single-line text input with a label.
 * @category Inputs
 * @use Short free text: a name, a search, an email address.
 * @use With `hideLabel` for a compact field such as search: the label becomes the placeholder and stays the accessible name.
 * @avoid More than one line of text. Use TextArea.
 * @avoid A placeholder that holds instructions the person needs while typing. Put those in `hint`.
 * @a11y The label is always the input's accessible name, shown or hidden.
 * @a11y `error` sets `aria-invalid` and is tied to the input with `aria-describedby`.
 * @a11y The error has an icon as well as red text, and says how to fix the problem.
 * @example
 * <Field label="Owner's email" type="email" hint="We send one message asking them to confirm." />
 * @mistake
 * // The error says what is wrong but not how to fix it.
 * <Field label="Owner's email" error="Invalid input" />
 */
export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Names the field. Always required. */
  label: string;
  /**
   * Hides the label visually and uses it as the placeholder.
   * @default false
   */
  hideLabel?: boolean;
  /** Help that stays visible under the field. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hideLabel = false, hint, error, id, className, placeholder, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  return (
    <div className={cx('lgd-field', className)}>
      <label htmlFor={inputId} className={hideLabel ? 'lgd-visually-hidden' : 'lgd-field__label'}>
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        className="lgd-field__input"
        placeholder={placeholder ?? (hideLabel ? label : undefined)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        {...rest}
      />
      <FieldMessage id={messageId} hint={hint} error={error} />
    </div>
  );
});

/**
 * @purpose A multi-line text input with its label inside the box.
 * @category Inputs
 * @use Free text of a sentence or more: a reason, a note, a message draft.
 * @avoid A single short value. Use Field.
 * @a11y The label sits inside the box and stays visible while typing; it is the accessible name.
 * @a11y `error` sets `aria-invalid` and is tied to the textarea with `aria-describedby`.
 * @a11y The focus ring is drawn around the whole box.
 * @example
 * <TextArea label="Reason for the change" hint="Shown in the resource's history." />
 * @mistake
 * // A placeholder instead of a label: it vanishes as soon as the person types.
 * <textarea placeholder="Reason for the change" />
 */
export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Names the field. Shown inside the box, above the text. */
  label: string;
  /** Help that stays visible under the box. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, hint, error, id, className, rows = 3, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  return (
    <div className={cx('lgd-field', className)}>
      <div className={cx('lgd-textarea', error ? 'lgd-textarea--invalid' : null)}>
        <label htmlFor={inputId} className="lgd-textarea__label">
          {label}
        </label>
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          className="lgd-textarea__input"
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          {...rest}
        />
      </div>
      <FieldMessage id={messageId} hint={hint} error={error} />
    </div>
  );
});
