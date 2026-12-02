import { forwardRef, useId, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react';
import { FieldMessage } from './Field';
import { cx } from './cx';

/**
 * @purpose Picks a number from a range by dragging, with the value always written out.
 * @category Inputs
 * @use A value where the rough size matters more than the exact digits: a threshold, a retention period, a sample rate.
 * @use `kind="contained"` in dense settings panels: the label and value sit inside the track, which fills as it moves.
 * @avoid An exact value the person already knows, such as a port number. Use a Field with `type="number"`.
 * @avoid A range with more than about 100 steps that people must hit exactly. Add a Field beside it, or use one instead.
 * @a11y A native range input: arrow keys step, Page Up and Page Down take bigger steps, Home and End jump to the ends.
 * @a11y `aria-valuetext` reads the value with its unit ("30 days"), not a bare number.
 * @a11y The value is written as a number beside the label, so the fill is never the only cue.
 * @a11y The whole track is a 44px target.
 * @example
 * <Slider label="Snooze for" unit=" days" min={1} max={90} value={days} onChange={setDays} />
 * @mistake
 * // No written value: people have to guess where the thumb sits.
 * <input type="range" min={1} max={90} />
 */
export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'size'> {
  /** Names the value. Always shown. */
  label: string;
  /** The current value. */
  value: number;
  /** Called with the new value as it moves. */
  onChange: (value: number) => void;
  /**
   * The lowest value.
   * @default 0
   */
  min?: number;
  /**
   * The highest value.
   * @default 100
   */
  max?: number;
  /**
   * The size of one step.
   * @default 1
   */
  step?: number;
  /** A short unit after the value: "%", " days". */
  unit?: string;
  /** Formats the written value. Defaults to the reader's number format plus `unit`. */
  format?: (value: number) => string;
  /**
   * `contained` puts the label and value inside a track that fills as it moves.
   * @default "plain"
   */
  kind?: 'plain' | 'contained';
  /** Help that stays visible under the slider. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { label, value, onChange, min = 0, max = 100, step = 1, unit = '', format, kind = 'plain', hint, error, id, className, disabled, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const written = format ? format(value) : `${value.toLocaleString()}${unit}`;
  const share = max > min ? ((Math.min(max, Math.max(min, value)) - min) / (max - min)) * 100 : 0;
  // The filled share is drawn by CSS from this one custom property.
  const fill = { '--lgd-slider-fill': `${share}%` } as CSSProperties;

  const input = (
    <input
      ref={ref}
      id={inputId}
      type="range"
      className="lgd-slider__input"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      aria-valuetext={written}
      aria-invalid={error ? true : undefined}
      aria-describedby={error || hint ? messageId : undefined}
      onChange={(event) => onChange(Number(event.target.value))}
      {...rest}
    />
  );

  return (
    <div className={cx('lgd-field lgd-slider', `lgd-slider--${kind}`, disabled && 'lgd-slider--disabled', className)} style={fill}>
      {kind === 'contained' ? (
        <div className={cx('lgd-slider__box', error ? 'lgd-slider__box--invalid' : null)}>
          <span className="lgd-slider__fill" aria-hidden="true" />
          <label htmlFor={inputId} className="lgd-slider__label">
            {label}
          </label>
          <output htmlFor={inputId} className="lgd-slider__value lgd-tabular" aria-hidden="true">
            {written}
          </output>
          {input}
        </div>
      ) : (
        <>
          <div className="lgd-slider__head">
            <label htmlFor={inputId} className="lgd-field__label">
              {label}
            </label>
            <output htmlFor={inputId} className="lgd-slider__value lgd-tabular" aria-hidden="true">
              {written}
            </output>
          </div>
          {input}
        </>
      )}
      <FieldMessage id={messageId} hint={hint} error={error} />
    </div>
  );
});
