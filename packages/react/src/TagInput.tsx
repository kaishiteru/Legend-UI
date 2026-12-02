import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import { FieldMessage } from './Field';
import { Tag } from './Tag';
import { cx } from './cx';

/**
 * @purpose A field that turns typed words into removable Tags.
 * @category Inputs
 * @use A short list of free-form values: labels on a resource, email recipients, regions to include.
 * @use `validate` to refuse a value with a reason, such as a malformed email address.
 * @avoid Picking from a known, short list. Use Checkboxes or a Select.
 * @avoid Values that need colour or a status. Tags are always neutral.
 * @a11y The text input keeps the label as its name; the tags are a list named by the same label.
 * @a11y Enter or a comma adds the typed value; Backspace in an empty field removes the last tag. Each tag also has its own remove button.
 * @a11y Every add and remove is announced, and a refused value is explained in the error.
 * @example
 * <TagInput label="Regions" value={regions} onChange={setRegions} hint="Press Enter after each region." />
 * @mistake
 * // Nothing tells people how to add a tag, so they type a whole sentence.
 * <TagInput label="Regions" value={regions} onChange={setRegions} />
 */
export interface TagInputProps {
  /** Names the field. Always shown. */
  label: string;
  /** The tags. */
  value: ReadonlyArray<string>;
  /** Called with the new list after a tag is added or removed. */
  onChange: (value: string[]) => void;
  /** Returns why a value can't be added, or nothing to accept it. */
  validate?: (tag: string) => string | undefined;
  /** The most tags allowed. */
  max?: number;
  /** Help that stays visible under the field. Say how to add a tag. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /** Shown in the empty input. */
  placeholder?: string;
  /**
   * Disables the field and every remove button.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function TagInput({ label, value, onChange, validate, max, hint, error, placeholder, disabled = false, className }: TagInputProps) {
  const inputId = useId();
  const messageId = `${inputId}-message`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [refused, setRefused] = useState<string>();
  const [announcement, setAnnouncement] = useState('');
  const full = max !== undefined && value.length >= max;
  const shownError = error ?? refused;

  function add(raw: string): boolean {
    const words = raw
      .split(',')
      .map((word) => word.trim())
      .filter(Boolean);
    if (words.length === 0) return false;
    const next = [...value];
    for (const word of words) {
      if (next.includes(word)) continue;
      if (max !== undefined && next.length >= max) {
        setRefused(`You can add up to ${max}. Remove one to add another.`);
        return false;
      }
      const reason = validate?.(word);
      if (reason) {
        setRefused(reason);
        return false;
      }
      next.push(word);
    }
    setRefused(undefined);
    if (next.length !== value.length) {
      onChange(next);
      setAnnouncement(`Added ${next.slice(value.length).join(', ')}`);
    }
    return true;
  }

  function remove(tag: string) {
    onChange(value.filter((item) => item !== tag));
    setAnnouncement(`Removed ${tag}`);
    setRefused(undefined);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if ((event.key === 'Enter' || event.key === ',') && text.trim()) {
      event.preventDefault();
      if (add(text)) setText('');
    } else if (event.key === 'Backspace' && text === '' && value.length > 0) {
      remove(value[value.length - 1]);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text');
    if (!pasted.includes(',') && !pasted.includes('\n')) return;
    event.preventDefault();
    if (add(pasted.replace(/\n/g, ','))) setText('');
  }

  return (
    <div className={cx('lgd-field lgd-tag-input', disabled && 'lgd-tag-input--disabled', className)}>
      <label htmlFor={inputId} className="lgd-field__label">
        {label}
      </label>
      {/* A click anywhere in the box, outside a tag, puts the caret in the input. The input stays the keyboard route. */}
      <div
        className={cx('lgd-tag-input__box', shownError ? 'lgd-tag-input__box--invalid' : null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus();
        }}
      >
        {value.length > 0 ? (
          <ul className="lgd-tag-input__tags" aria-label={label}>
            {value.map((tag) => (
              <li key={tag}>
                <Tag onRemove={disabled ? undefined : () => remove(tag)}>{tag}</Tag>
              </li>
            ))}
          </ul>
        ) : null}
        <input
          ref={inputRef}
          id={inputId}
          className="lgd-tag-input__input"
          value={text}
          placeholder={full ? undefined : placeholder}
          disabled={disabled}
          enterKeyHint="enter"
          aria-invalid={shownError ? true : undefined}
          aria-describedby={shownError || hint ? messageId : undefined}
          onChange={(event) => {
            setText(event.target.value);
            if (refused) setRefused(undefined);
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => {
            if (text.trim() && add(text)) setText('');
          }}
        />
      </div>
      <FieldMessage id={messageId} hint={hint} error={shownError} />
      <span className="lgd-visually-hidden" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
