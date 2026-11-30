import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose Turns a setting on or off, taking effect at once.
 * @category Inputs
 * @use A setting that applies as soon as it is flipped: "Notify me when an owner answers".
 * @avoid A choice that only applies after Save. Use a Checkbox.
 * @avoid Selecting rows. Use a Checkbox.
 * @avoid An action. "Archive" is a Button, not a state.
 * @a11y A native checkbox with `role="switch"`, announced as on or off. Space toggles it.
 * @a11y On and off differ by the thumb's position as well as by colour.
 * @a11y The whole label is a 44px target.
 * @example
 * <Toggle label="Notify me when an owner answers" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
 * @mistake
 * // The label describes the off state, so "on" reads as its opposite.
 * <Toggle label="Disable notifications" checked={off} onChange={flip} />
 */
export interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role'> {
  /** Names the setting, in the positive: what is true when it is on. */
  label: ReactNode;
  /**
   * Hides the label visually. It stays the accessible name.
   * @default false
   */
  hideLabel?: boolean;
}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(function Toggle(
  { label, hideLabel = false, className, ...rest },
  ref,
) {
  return (
    <label className={cx('lgd-toggle', className)}>
      <input ref={ref} type="checkbox" role="switch" className="lgd-toggle__input" {...rest} />
      <span className={hideLabel ? 'lgd-visually-hidden' : 'lgd-toggle__label'}>{label}</span>
    </label>
  );
});
