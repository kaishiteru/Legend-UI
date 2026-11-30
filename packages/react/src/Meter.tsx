import { useId, type CSSProperties } from 'react';
import { cx } from './cx';

/**
 * @purpose Shows a value within a known range, with the number written beside it.
 * @category Display
 * @use Progress toward a goal or a share of a whole: "38 of 42 resources have an owner".
 * @avoid A task that is running. That is progress, not a measurement.
 * @avoid Colouring the fill by status. Charts stay neutral; say the status in words or with a Badge.
 * @avoid Hiding the number. The bar is the picture, the number is the fact.
 * @a11y `role="meter"` with min, max and current value, named by its label.
 * @a11y `valueText` is what a screen reader says, so write it as a person would: "38 of 42".
 * @example
 * <Meter label="Resources with an owner" value={38} max={42} valueText="38 of 42" />
 * @mistake
 * // No written value and a status colour on the fill.
 * <Meter label="Coverage" value={90} className="green-fill" valueText="" />
 */
export interface MeterProps {
  /** Names what is measured. */
  label: string;
  /** The current value. */
  value: number;
  /**
   * The low end of the range.
   * @default 0
   */
  min?: number;
  /**
   * The high end of the range.
   * @default 100
   */
  max?: number;
  /** The value as written beside the bar and read aloud. Defaults to the number. */
  valueText?: string;
  className?: string;
}

export function Meter({ label, value, min = 0, max = 100, valueText, className }: MeterProps) {
  const id = useId();
  const span = max - min;
  const fraction = span > 0 ? Math.min(1, Math.max(0, (value - min) / span)) : 0;
  const text = valueText ?? String(value);
  return (
    <div className={cx('lgd-meter', className)}>
      <span id={id} className="lgd-meter__label">
        {label}
      </span>
      <div className="lgd-meter__row">
        <div
          role="meter"
          aria-labelledby={id}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={text}
          className="lgd-meter__track"
          style={{ '--lgd-meter-fraction': fraction } as CSSProperties}
        >
          <div className="lgd-meter__fill" />
        </div>
        <span className="lgd-meter__value lgd-tabular" aria-hidden="true">
          {text}
        </span>
      </div>
    </div>
  );
}
