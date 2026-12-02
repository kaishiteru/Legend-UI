import { useId, useState, type ReactNode } from 'react';
import { FieldMessage } from './Field';
import { cx } from './cx';

/**
 * @purpose A one-time code typed into a row of boxes, one character each.
 * @category Inputs
 * @use Verification and sign-in codes sent by email, text or an authenticator app.
 * @use `onComplete` to check the code as soon as the last character is in, without a submit button.
 * @avoid Passwords or anything long-lived. Use a Field with `type="password"`.
 * @avoid Codes longer than eight characters. Use a Field, so people can see the whole value.
 * @a11y One real input sits under the boxes, so paste, autofill from a text message and screen readers all see a single field.
 * @a11y `autocomplete="one-time-code"` lets phones offer the code from a text message.
 * @a11y The boxes draw what is typed; the one being typed into has the focus ring.
 * @example
 * <OtpInput label="Verification code" value={code} onChange={setCode} onComplete={verify} hint="Sent to d.okafor@example.com." />
 * @mistake
 * // Six separate inputs: paste and autofill break, and a screen reader hears six unnamed fields.
 * {[0, 1, 2, 3, 4, 5].map((i) => <input key={i} maxLength={1} />)}
 */
export interface OtpInputProps {
  /** Names the code. Always shown. */
  label: string;
  /** The characters typed so far. */
  value: string;
  /** Called with the new value on every change. */
  onChange: (value: string) => void;
  /** Called once with the full code when the last character is typed or pasted. */
  onComplete?: (value: string) => void;
  /**
   * How many characters the code has.
   * @default 6
   */
  length?: number;
  /**
   * `numeric` takes digits only and shows a number pad on phones.
   * @default "numeric"
   */
  kind?: 'numeric' | 'text';
  /** Help that stays visible under the boxes: where the code was sent. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /**
   * Disables the input, for example while the code is checked.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function OtpInput({ label, value, onChange, onComplete, length = 6, kind = 'numeric', hint, error, disabled = false, className }: OtpInputProps) {
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const [focused, setFocused] = useState(false);
  const allowed = kind === 'numeric' ? /\D/g : /[^0-9a-z]/gi;
  const active = Math.min(value.length, length - 1);

  function update(raw: string) {
    const next = raw.replace(allowed, '').slice(0, length);
    const clean = kind === 'text' ? next.toUpperCase() : next;
    onChange(clean);
    if (clean.length === length && value.length !== length) onComplete?.(clean);
  }

  return (
    <div className={cx('lgd-field lgd-otp', disabled && 'lgd-otp--disabled', className)}>
      <label htmlFor={inputId} className="lgd-field__label">
        {label}
      </label>
      <div className={cx('lgd-otp__box', error ? 'lgd-otp__box--invalid' : null)}>
        <div className="lgd-otp__slots" aria-hidden="true">
          {Array.from({ length }, (_, index) => (
            <span
              key={index}
              className={cx('lgd-otp__slot lgd-tabular', focused && index === active ? 'lgd-otp__slot--active' : null)}
            >
              {value[index] ?? ''}
            </span>
          ))}
        </div>
        <input
          id={inputId}
          className="lgd-otp__input"
          value={value}
          disabled={disabled}
          maxLength={length}
          inputMode={kind === 'numeric' ? 'numeric' : 'text'}
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          onChange={(event) => update(event.target.value)}
          onFocus={(event) => {
            setFocused(true);
            // The caret always sits after the last character, under the next empty box.
            const end = event.target.value.length;
            event.target.setSelectionRange(end, end);
          }}
          onSelect={(event) => {
            const input = event.currentTarget;
            const end = input.value.length;
            if (input.selectionStart !== end || input.selectionEnd !== end) input.setSelectionRange(end, end);
          }}
          onBlur={() => setFocused(false)}
        />
      </div>
      <FieldMessage id={messageId} hint={hint} error={error} />
    </div>
  );
}
