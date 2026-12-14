import { useId, useRef } from 'react';
import { cx } from './cx';
import { useSelectionMark } from './useSelectionMark';

/**
 * @purpose Switches between two to four views of the same content.
 * @category Inputs
 * @use A filter or mode with a few short, fixed options: All, Mine, Unowned.
 * @avoid More than four options, or long labels. Use Tabs.
 * @avoid Switching whole sections of a page. Use Tabs.
 * @avoid Turning something on or off. Use a Checkbox.
 * @a11y A radio group: Tab reaches it once, arrow keys move the selection.
 * @a11y The selected option is shown by colour and by an outline, never colour alone.
 * @a11y The outline slides to the new option. It jumps instead when the system asks for reduced motion.
 * @example
 * <Segments
 *   label="Show"
 *   options={[{ value: 'all', label: 'All' }, { value: 'mine', label: 'Mine' }]}
 *   value={scope}
 *   onChange={setScope}
 * />
 * @mistake
 * // Used as a toggle for a setting.
 * <Segments label="Alerts" options={[{ value: 'on', label: 'On' }, { value: 'off', label: 'Off' }]} value="on" onChange={set} />
 */
export interface SegmentsProps<T extends string = string> {
  /** Accessible name for the group. */
  label: string;
  /** Two to four options. */
  options: ReadonlyArray<{ value: T; label: string }>;
  /** The selected option's value. */
  value: T;
  /** Called with the newly selected value. */
  onChange: (value: T) => void;
  className?: string;
}

export function Segments<T extends string = string>({ label, options, value, onChange, className }: SegmentsProps<T>) {
  const name = useId();
  const list = useRef<HTMLDivElement>(null);
  useSelectionMark(list, '.lgd-segment:has(:checked)', value);
  return (
    <div ref={list} role="radiogroup" aria-label={label} className={cx('lgd-segments', className)}>
      <span aria-hidden="true" className="lgd-segments__mark" />
      {options.map((option) => (
        <label key={option.value} className="lgd-segment">
          <input
            type="radio"
            className="lgd-segment__input"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span className="lgd-segment__label">{option.label}</span>
        </label>
      ))}
    </div>
  );
}
