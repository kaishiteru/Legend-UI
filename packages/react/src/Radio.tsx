import { createContext, useContext, useId, type ReactNode } from 'react';
import { FieldMessage } from './Field';
import { cx } from './cx';

interface Group {
  name: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

const GroupContext = createContext<Group | null>(null);

/**
 * @purpose A labelled set of Radios, of which exactly one is chosen.
 * @category Inputs
 * @use Choosing one of two to six options in a form, where each option needs its full label visible.
 * @use `value=""` when the choice must be the person's own, such as accepting or overruling an AI suggestion: nothing starts chosen, so say a choice is needed and keep the next step disabled until one is made. Otherwise start on a safe default.
 * @use `orientation="horizontal"` for two to four short options, such as sizes or kinds, that fit on one line.
 * @avoid Two to four short options that switch a view. Use Segments.
 * @avoid More than six options. Use Select.
 * @avoid A single on-or-off choice. Use Checkbox or Toggle.
 * @avoid Preselecting what an AI suggested. Show the suggestion beside the group and let the person choose it.
 * @a11y A `radiogroup` named by its label: Tab reaches it once, arrow keys move the choice.
 * @a11y `error` is tied to the group with `aria-describedby` and says how to fix the problem.
 * @example
 * <RadioGroup label="Snooze for" value={period} onChange={setPeriod}>
 *   <Radio value="7" label="7 days" />
 *   <Radio value="30" label="30 days" />
 *   <Radio value="90" label="90 days" />
 * </RadioGroup>
 * @mistake
 * // The AI's suggestion chosen for the person: it reads as their decision, and one press confirms it unread.
 * <RadioGroup label="Severity" value={aiSuggestion} onChange={setSeverity}>...</RadioGroup>
 */
export interface RadioGroupProps {
  /** Names the group. Always shown. */
  label: string;
  /** The chosen option's value. */
  value: string;
  /** Called with the newly chosen value. */
  onChange: (value: string) => void;
  /** Radios. */
  children: ReactNode;
  /** Help that stays visible under the options. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /**
   * Disables every option.
   * @default false
   */
  disabled?: boolean;
  /**
   * `vertical` stacks the options; `horizontal` puts them on one line, wrapping when the line runs out.
   * @default "vertical"
   */
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

export function RadioGroup({ label, value, onChange, children, hint, error, disabled = false, orientation = 'vertical', className }: RadioGroupProps) {
  const name = useId();
  const labelId = useId();
  const messageId = useId();
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelId}
      aria-describedby={error || hint ? messageId : undefined}
      aria-invalid={error ? true : undefined}
      className={cx('lgd-radio-group', orientation === 'horizontal' && 'lgd-radio-group--horizontal', className)}
    >
      <span id={labelId} className="lgd-radio-group__label">
        {label}
      </span>
      <div className="lgd-radio-group__options">
        <GroupContext.Provider value={{ name, value, disabled, onChange }}>{children}</GroupContext.Provider>
      </div>
      <FieldMessage id={messageId} hint={hint} error={error} />
    </div>
  );
}

/**
 * @purpose One option in a RadioGroup.
 * @category Inputs
 * @use Inside a RadioGroup, one per option.
 * @avoid Use outside a RadioGroup. A lone radio can't be unchosen.
 * @avoid Labels that only make sense after reading the others. Each should stand alone.
 * @a11y A native radio. The whole label is a 44px target.
 * @a11y The chosen option shows a filled dot as well as the action colour.
 * @example
 * <Radio value="30" label="30 days" />
 * @mistake
 * // A radio on its own, used as a checkbox.
 * <Radio value="agree" label="I agree" />
 */
export interface RadioProps {
  /** The value reported when this option is chosen. */
  value: string;
  /** Names the option. */
  label: ReactNode;
  /**
   * Disables this option.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function Radio({ value, label, disabled = false, className }: RadioProps) {
  const group = useContext(GroupContext);
  if (!group) throw new Error('Radio must be inside a RadioGroup.');
  return (
    <label className={cx('lgd-radio', className)}>
      <input
        type="radio"
        className="lgd-radio__input"
        name={group.name}
        value={value}
        checked={group.value === value}
        disabled={disabled || group.disabled}
        onChange={() => group.onChange(value)}
      />
      <span className="lgd-radio__label">{label}</span>
    </label>
  );
}
