import { useId } from 'react';
import { ChartPatterns, FillSwatch, MAX_SLICES, fillProps, groundProps, formatValue } from './chart';
import { cx } from './cx';

const SIZE = 160;
const CENTER = SIZE / 2;
const OUTER = 79.5;
const INNER = 52;
const GAP = 0.03;

function sector(start: number, end: number) {
  const point = (radius: number, angle: number) => `${(CENTER + radius * Math.cos(angle)).toFixed(2)} ${(CENTER + radius * Math.sin(angle)).toFixed(2)}`;
  const large = end - start > Math.PI ? 1 : 0;
  return `M${point(OUTER, start)}A${OUTER} ${OUTER} 0 ${large} 1 ${point(OUTER, end)}L${point(INNER, end)}A${INNER} ${INNER} 0 ${large} 0 ${point(INNER, start)}Z`;
}

/**
 * @purpose How a whole splits into a few parts, with every part's value and share written beside the ring.
 * @category Charts
 * @use Two to five parts of one total: spend by team, resources by owner status.
 * @use Slices differ by fill (solid, hatched, outline, dotted, cross-hatched) in techie. A filled theme gives each slice a solid colour instead, and every slice is named with its value beside the ring.
 * @avoid More than five parts. Group the smallest into "Other", or use a BarList.
 * @avoid Comparing parts that are close in size. Angles are hard to compare; a BarList is clearer.
 * @avoid Values that do not add up to a meaningful whole.
 * @a11y The ring is decoration; the list beside it holds every label, value and share as text.
 * @a11y The total is written in the middle.
 * @example
 * <DonutChart
 *   label="Resources by owner status"
 *   slices={[
 *     { label: 'Confirmed', value: 38 },
 *     { label: 'Suggested', value: 3 },
 *     { label: 'Unknown', value: 1 },
 *   ]}
 * />
 * @mistake
 * // Eight slices: the small ones are slivers nobody can read. Group them into "Other".
 * <DonutChart label="Cost" slices={eightTeams} />
 */
export interface DonutChartProps {
  /** Names the chart. Shown as its title. */
  label: string;
  /** Two to five parts, largest first. */
  slices: ReadonlyArray<{ label: string; value: number }>;
  /** A short unit after each value: "%", " $". */
  unit?: string;
  /**
   * Caption under the total in the middle.
   * @default "Total"
   */
  totalLabel?: string;
  /** Formats values. Defaults to the reader's number format. */
  format?: (value: number) => string;
  className?: string;
}

export function DonutChart({ label, slices, unit, totalLabel = 'Total', format, className }: DonutChartProps) {
  const patternId = useId();
  const shown = slices.slice(0, MAX_SLICES);
  const total = shown.reduce((sum, slice) => sum + Math.max(0, slice.value), 0);
  const gap = shown.length > 1 ? GAP : 0;

  let angle = -Math.PI / 2;
  const arcs = shown.map((slice) => {
    const span = total > 0 ? (Math.max(0, slice.value) / total) * Math.PI * 2 : 0;
    const start = angle + gap / 2;
    const end = angle + Math.min(span, Math.PI * 2 - 0.0001) - gap / 2;
    angle += span;
    return { start, end, span };
  });

  return (
    <figure className={cx('lgd-chart lgd-donut-chart', className)}>
      <figcaption className="lgd-chart__title">{label}</figcaption>
      <div className="lgd-donut-chart__body">
        <div className="lgd-donut-chart__ring">
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            <ChartPatterns id={patternId} />
            {arcs.map((arc, index) =>
              arc.span > 0 ? (
                <g key={shown[index].label}>
                  <path d={sector(arc.start, arc.end)} {...groundProps(index)} />
                  <path d={sector(arc.start, arc.end)} {...fillProps(patternId, index)} />
                </g>
              ) : null,
            )}
          </svg>
          <span className="lgd-donut-chart__total">
            <span className="lgd-donut-chart__total-value lgd-tabular">{formatValue(total, unit, format)}</span>
            <span className="lgd-donut-chart__total-label">{totalLabel}</span>
          </span>
        </div>
        <ul role="list" className="lgd-donut-chart__parts">
          {shown.map((slice, index) => (
            <li key={slice.label} className="lgd-donut-chart__part">
              <FillSwatch patternId={patternId} index={index} />
              <span className="lgd-donut-chart__part-label">{slice.label}</span>
              <span className="lgd-donut-chart__part-value lgd-tabular">
                {formatValue(slice.value, unit, format)}
                <span className="lgd-donut-chart__part-share">{total > 0 ? Math.round((slice.value / total) * 100) : 0}%</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
