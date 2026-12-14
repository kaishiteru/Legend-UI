import { useId, type CSSProperties } from 'react';
import { cx } from './cx';

/**
 * @purpose Shows a value within a known range, with the number written beside it.
 * @category Display
 * @use Progress toward a goal or a share of a whole: "38 of 42 resources have an owner".
 * @avoid A task that is running. That is progress, not a measurement.
 * @avoid Colouring the fill by status. A fill never means good or bad; say the status in words or with a Badge.
 * @avoid Hiding the number. The bar is the picture, the number is the fact.
 * @use `shape="ring"` for a single headline figure in a tile or summary, with a short `valueText` such as "64%".
 * @a11y `role="meter"` with min, max and current value, named by its label.
 * @a11y `valueText` is what a screen reader says, so write it as a person would: "38 of 42".
 * @a11y In a bar the number sits in a 128px column, so the bar keeps its width as the number changes, and bars stacked in a group line up.
 * @a11y The ring follows the same rule as the bar: the theme draws the track (outlined with an inset fill, or a filled band), and the number is written in the middle.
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
  /**
   * `bar` runs across the width with the number beside it; `ring` is a 72px circle with the number inside;
   * `gauge` is a 120px half-ring, like a dial, with the number under its arch.
   * @default "bar"
   */
  shape?: 'bar' | 'ring' | 'gauge';
  className?: string;
}

// Ring geometry in a 72-unit box: an outlined track between r 25 and r 36, and a fill 2 units in from each edge.
const RING = { outer: 35.5, inner: 25.5, fill: 30.5, width: 5 };
const CIRCUMFERENCE = 2 * Math.PI * RING.fill;

// Gauge geometry in a 120 by 62 box: the same track and inset fill, bent into a half-ring over (60, 60).
const GAUGE = { cx: 60, cy: 60, outer: 58.5, inner: 44.5, fill: 51.5, width: 9 };
const HALF = Math.PI * GAUGE.fill;
const GAUGE_TRACK =
  `M${GAUGE.cx - GAUGE.outer} ${GAUGE.cy}A${GAUGE.outer} ${GAUGE.outer} 0 0 1 ${GAUGE.cx + GAUGE.outer} ${GAUGE.cy}` +
  `L${GAUGE.cx + GAUGE.inner} ${GAUGE.cy}A${GAUGE.inner} ${GAUGE.inner} 0 0 0 ${GAUGE.cx - GAUGE.inner} ${GAUGE.cy}Z`;
const GAUGE_FILL = `M${GAUGE.cx - GAUGE.fill} ${GAUGE.cy}A${GAUGE.fill} ${GAUGE.fill} 0 0 1 ${GAUGE.cx + GAUGE.fill} ${GAUGE.cy}`;

export function Meter({ label, value, min = 0, max = 100, valueText, shape = 'bar', className }: MeterProps) {
  const id = useId();
  const span = max - min;
  const fraction = span > 0 ? Math.min(1, Math.max(0, (value - min) / span)) : 0;
  const text = valueText ?? String(value);
  const meter = {
    role: 'meter',
    'aria-labelledby': id,
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-valuenow': value,
    'aria-valuetext': text,
  } as const;

  if (shape === 'gauge') {
    return (
      <div className={cx('lgd-meter lgd-meter--gauge', className)}>
        <span id={id} className="lgd-meter__label">
          {label}
        </span>
        <div {...meter} className="lgd-meter__gauge">
          <svg viewBox="0 0 120 62" aria-hidden="true" className="lgd-meter__gauge-art">
            <path d={GAUGE_FILL} strokeWidth={GAUGE.width} className="lgd-meter__ring-ground" />
            <path d={GAUGE_TRACK} className="lgd-meter__ring-track" />
            <path d={GAUGE_FILL} strokeWidth={GAUGE.width} strokeDasharray={`${fraction * HALF} ${HALF}`} className="lgd-meter__ring-fill" />
          </svg>
          <span className="lgd-meter__gauge-value lgd-tabular" aria-hidden="true">
            {text}
          </span>
        </div>
      </div>
    );
  }

  if (shape === 'ring') {
    return (
      <div className={cx('lgd-meter lgd-meter--ring', className)}>
        <span id={id} className="lgd-meter__label">
          {label}
        </span>
        <div {...meter} className="lgd-meter__ring">
          <svg viewBox="0 0 72 72" aria-hidden="true" className="lgd-meter__ring-art">
            <circle cx="36" cy="36" r={RING.fill} strokeWidth={RING.width} className="lgd-meter__ring-ground" />
            <circle cx="36" cy="36" r={RING.outer} className="lgd-meter__ring-track" />
            <circle cx="36" cy="36" r={RING.inner} className="lgd-meter__ring-track" />
            <circle
              cx="36"
              cy="36"
              r={RING.fill}
              strokeWidth={RING.width}
              strokeDasharray={`${fraction * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              className="lgd-meter__ring-fill"
            />
          </svg>
          <span className="lgd-meter__ring-value lgd-tabular" aria-hidden="true">
            {text}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={cx('lgd-meter', className)}>
      <span id={id} className="lgd-meter__label">
        {label}
      </span>
      <div className="lgd-meter__row">
        <div
          {...meter}
          className="lgd-meter__track"
          style={{ '--_meter-fraction': fraction } as CSSProperties}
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
