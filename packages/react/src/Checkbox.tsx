import { Check, Minus } from '@phosphor-icons/react';
import { forwardRef, useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose Selects an item, or turns one option on or off.
 * @category Inputs
 * @use Picking rows for a bulk action, together with a SelectionBar.
 * @use A single yes-or-no option in a form.
 * @use `indeterminate` on a "select all" box when only some rows are picked.
 * @avoid Choosing one of several options. Use Segments.
 * @avoid An action that happens at once, like Archive. Use a Button.
 * @a11y A native checkbox: Space toggles it. The whole label is a 44px target.
 * @a11y `hideLabel` keeps the label as the accessible name. In a list, name the row: "Select vol-0a31f2".
 * @example
 * <Checkbox label="Select vol-0a31f2" hideLabel checked={picked} onChange={toggle} />
 * @mistake
 * // Every row's checkbox has the same name, so a screen reader can't tell them apart.
 * <Checkbox label="Select" hideLabel />
 */
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Names the checkbox. */
  label: ReactNode;
  /**
   * Hides the label visually. It stays the accessible name.
   * @default false
   */
  hideLabel?: boolean;
  /**
   * Shows a dash: some, but not all, of a group are selected.
   * @default false
   */
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, hideLabel = false, indeterminate = false, className, ...rest },
  ref,
) {
  const input = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={cx('lg-checkbox', className)}>
      <span className="lg-checkbox__box">
        <input
          ref={(element) => {
            input.current = element;
            if (typeof ref === 'function') ref(element);
            else if (ref) ref.current = element;
          }}
          type="checkbox"
          className="lg-checkbox__input"
          {...rest}
        />
        <Check aria-hidden="true" weight="bold" className="lg-checkbox__mark lg-checkbox__mark--check" />
        <Minus aria-hidden="true" weight="bold" className="lg-checkbox__mark lg-checkbox__mark--dash" />
      </span>
      <span className={hideLabel ? 'lg-visually-hidden' : 'lg-checkbox__label'}>{label}</span>
    </label>
  );
});
