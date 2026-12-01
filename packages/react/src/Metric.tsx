import { ArrowDownRight, ArrowUpRight, Minus } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Sparkline } from './Sparkline';
import { cx } from './cx';

const TREND = { up: { Icon: ArrowUpRight, word: 'Up' }, down: { Icon: ArrowDownRight, word: 'Down' }, flat: { Icon: Minus, word: 'No change' } } as const;

/**
 * @purpose One headline number with its label, its change and, if useful, a sparkline of its history.
 * @category Display
 * @use The few figures a screen is about: owned resources, monthly cost, open alerts. Three to four in a row.
 * @use `change` with `trend` to say how it moved; `tone` only when the change needs action or a goal was reached.
 * @avoid Every number on the page. If everything is a metric, nothing stands out.
 * @avoid Colouring a change because it went up or down. Up is not good and down is not bad; say what it means with `tone` only when it needs doing.
 * @a11y The label, value, unit and change read in order. The trend arrow is announced as words: "Up", "Down", "No change".
 * @a11y A sparkline, when given, is an image named with its first and latest values.
 * @example
 * <Metric label="Unowned resources" value={4} change="3 fewer since Monday" trend="down" history={[9, 8, 8, 6, 5, 4, 4]} />
 * @mistake
 * // Red because the number went down, though fewer unowned resources is good.
 * <Metric label="Unowned resources" value={4} change="-3" trend="down" tone="critical" />
 */
export interface MetricProps {
  /** What is measured. Shown as a small capital eyebrow. */
  label: string;
  /** The figure. Pass a number or text you have already formatted. */
  value: ReactNode;
  /** A short unit after the value: "%", "ms", "$". */
  unit?: string;
  /** How it moved, in words: "+12 since Monday". */
  change?: string;
  /** Which way it moved. Shown by the arrow's shape. */
  trend?: 'up' | 'down' | 'flat';
  /**
   * Colours the change only when it means something: it needs action, or a goal was reached.
   * @default "neutral"
   */
  tone?: 'neutral' | 'success' | 'caution' | 'critical';
  /** Recent values, oldest first, drawn as a sparkline. */
  history?: ReadonlyArray<number>;
  className?: string;
}

export function Metric({ label, value, unit, change, trend, tone = 'neutral', history, className }: MetricProps) {
  const trendInfo = trend ? TREND[trend] : null;
  return (
    <div className={cx('lgd-metric', className)}>
      <p className="lgd-metric__label">{label}</p>
      <p className="lgd-metric__value lgd-tabular">
        {value}
        {unit ? <span className="lgd-metric__unit">{unit}</span> : null}
      </p>
      {change ? (
        <p className={cx('lgd-metric__change', `lgd-metric__change--${tone}`)}>
          {trendInfo ? (
            <>
              <trendInfo.Icon aria-hidden="true" weight="bold" className="lgd-metric__trend" />
              <span className="lgd-visually-hidden">{trendInfo.word}: </span>
            </>
          ) : null}
          {change}
        </p>
      ) : null}
      {history && history.length > 1 ? <Sparkline label={`${label}, recent`} data={history} unit={unit} /> : null}
    </div>
  );
}
