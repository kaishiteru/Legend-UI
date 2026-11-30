import { CaretDown } from '@phosphor-icons/react';
import { forwardRef, useId, type ReactNode, type SelectHTMLAttributes } from 'react';
import { FieldMessage } from './Field';
import { cx } from './cx';

/**
 * @purpose A dropdown for choosing one option from a list.
 * @category Inputs
 * @use Choosing one of more than six options, or when space is tight: a region, a team, a time zone.
 * @avoid Two to four options. Use Segments or a RadioGroup, where every option is visible.
 * @avoid A menu of actions. A Select holds a value; it does not run commands.
 * @avoid Searching a long list. Use a SearchBar with a list of results.
 * @a11y A native `select`, so it uses the platform's own picker on phones and its own keyboard behaviour everywhere.
 * @a11y The label is always the accessible name, shown or hidden.
 * @a11y `error` sets `aria-invalid` and is tied to the select with `aria-describedby`.
 * @example
 * <Select label="Region" value={region} onChange={(e) => setRegion(e.target.value)}>
 *   <option value="eu-west-1">eu-west-1 (Ireland)</option>
 *   <option value="us-east-1">us-east-1 (N. Virginia)</option>
 * </Select>
 * @mistake
 * // The first option is doing the label's job and can be submitted as a value.
 * <Select label="Region">
 *   <option>Select a region</option>
 * </Select>
 */
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Names the field. Always required. */
  label: string;
  /**
   * Hides the label visually. It stays the accessible name.
   * @default false
   */
  hideLabel?: boolean;
  /** Help that stays visible under the field. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /** `option` elements. */
  children: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hideLabel = false, hint, error, id, className, children, ...rest },
  ref,
) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const messageId = `${selectId}-message`;
  return (
    <div className={cx('lgd-field', className)}>
      <label htmlFor={selectId} className={hideLabel ? 'lgd-visually-hidden' : 'lgd-field__label'}>
        {label}
      </label>
      <div className="lgd-select">
        <select
          ref={ref}
          id={selectId}
          className="lgd-select__input"
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          {...rest}
        >
          {children}
        </select>
        <CaretDown aria-hidden="true" className="lgd-select__icon" />
      </div>
      <FieldMessage id={messageId} hint={hint} error={error} />
    </div>
  );
});
