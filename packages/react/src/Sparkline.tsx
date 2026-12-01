import { formatValue, lineClass, scale } from './chart';
import { cx } from './cx';

const WIDTH = 96;
const HEIGHT = 24;
const PAD = 3;

/**
 * @purpose A small inline line showing which way a number has been going, with the latest value beside it.
 * @category Charts
 * @use Next to a figure in a Metric, a Row or a table cell, where a full chart would be too much.
 * @use Oldest value first.
 * @avoid Reading exact values off it. It shows a direction; put exact values in a LineChart.
 * @avoid Several sparklines on different scales next to each other. They look comparable but are not.
 * @a11y An image named by its label, its first value and its latest value: "CPU: 40% to 71%".
 * @a11y Neutral: a thin line in the chart colour and a dot on the latest value.
 * @example
 * <Sparkline label="CPU" unit="%" data={[40, 52, 48, 61, 58, 71]} />
 * @mistake
 * // One value: there is no line to draw, and no direction to show.
 * <Sparkline label="CPU" data={[71]} />
 */
export interface SparklineProps {
  /** What is measured. Part of the accessible name. */
  label: string;
  /** Recent values, oldest first. Two or more. */
  data: ReadonlyArray<number>;
  /** A short unit after the latest value: "%", "ms". */
  unit?: string;
  /** Formats the values. Defaults to the reader's number format. */
  format?: (value: number) => string;
  className?: string;
}

export function Sparkline({ label, data, unit, format, className }: SparklineProps) {
  const values = data.length > 0 ? data : [0];
  const low = Math.min(...values);
  const high = Math.max(...values);
  const x = scale([0, Math.max(1, values.length - 1)], [PAD, WIDTH - PAD]);
  const y = high === low ? () => HEIGHT / 2 : scale([low, high], [HEIGHT - PAD, PAD]);
  const path = values.map((value, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join('');
  const last = values[values.length - 1];
  const latest = formatValue(last, unit, format);
  const name = `${label}: ${formatValue(values[0], unit, format)} to ${latest}`;

  return (
    <span role="img" aria-label={name} className={cx('lgd-sparkline', className)}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="lgd-sparkline__art">
        <path d={path} className={lineClass(0)} />
        <circle cx={x(values.length - 1)} cy={y(last)} r={2.5} className="lgd-sparkline__dot" />
      </svg>
      <span className="lgd-sparkline__value lgd-tabular" aria-hidden="true">
        {latest}
      </span>
    </span>
  );
}
