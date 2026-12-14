import { useId } from 'react';
import {
  ChartLegend,
  ChartPatterns,
  ChartTable,
  FillSwatch,
  MAX_SERIES,
  fillProps,
  groundProps,
  formatValue,
  niceTicks,
  scale,
  textWidth,
  useWidth,
} from './chart';
import { cx } from './cx';

/**
 * @purpose Values for a few categories as vertical bars, with each value written on its bar.
 * @category Charts
 * @use Comparing a handful of categories, or the same categories across up to three series: cost by month for two teams.
 * @use Series differ by fill (solid, hatched, outline) in techie. A filled theme gives each series a solid colour instead.
 * @avoid Long category names or more than about twelve categories. Use a BarList, which has room for labels.
 * @avoid A trend over many points in time. Use a LineChart.
 * @a11y Every bar has its value written above it, and a hidden table holds every value.
 * @a11y The legend draws each series' fill, so it matches without colour.
 * @example
 * <BarChart
 *   label="Monthly cost"
 *   unit=" $"
 *   yLabel="Cost ($)"
 *   categories={['Jan', 'Feb', 'Mar']}
 *   series={[
 *     { name: 'Checkout', values: [1180, 1240, 990] },
 *     { name: 'Payments', values: [412, 430, 455] },
 *   ]}
 * />
 * @mistake
 * // Bars without written values: people guess from the axis.
 * <BarChart label="Cost" categories={months} series={series} format={() => ''} />
 */
export interface BarChartProps {
  /** Names the chart. Shown as its title. */
  label: string;
  /** The categories along the x axis. */
  categories: ReadonlyArray<string>;
  /** Up to three series, each with one value per category. */
  series: ReadonlyArray<{ name: string; values: ReadonlyArray<number> }>;
  /** A short unit after each value: "%", " $". */
  unit?: string;
  /** Names the y axis and its unit: "Cost ($)". */
  yLabel?: string;
  /** Names the x axis: "Month". */
  xLabel?: string;
  /**
   * Height of the plot in pixels.
   * @default 240
   */
  height?: number;
  /** Formats values and ticks. Defaults to the reader's number format. */
  format?: (value: number) => string;
  className?: string;
}

const TOP = 20;
const RIGHT = 8;
const BOTTOM = 28;
const GAP = 4;

export function BarChart({ label, categories, series, unit, yLabel, xLabel, height = 240, format, className }: BarChartProps) {
  const patternId = useId();
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const shown = series.slice(0, MAX_SERIES);
  const count = Math.max(1, categories.length);
  const values = shown.flatMap((item) => item.values);
  const ticks = niceTicks(Math.min(0, ...values), Math.max(0, ...values));
  const tickText = ticks.map((tick) => formatValue(tick, '', format));
  const left = Math.max(...tickText.map(textWidth)) + 12;
  const plotWidth = Math.max(1, width - left - RIGHT);
  const band = plotWidth / count;
  const barWidth = Math.max(4, Math.min(32, (band * 0.7 - GAP * (shown.length - 1)) / Math.max(1, shown.length)));
  // When a value is wider than its bar, it turns upright and runs up from the bar, so labels never collide.
  const longest = Math.max(0, ...values.map((value) => textWidth(formatValue(value, unit, format))));
  const upright = longest > barWidth + GAP;
  const top = upright ? longest + 8 : TOP;
  const plotHeight = Math.max(1, height - top - BOTTOM);
  const y = scale([ticks[0], ticks[ticks.length - 1]], [top + plotHeight, top]);
  const groupWidth = barWidth * shown.length + GAP * (shown.length - 1);
  const zero = y(Math.max(ticks[0], Math.min(0, ticks[ticks.length - 1])));

  return (
    <figure className={cx('lgd-chart lgd-bar-chart', className)}>
      <figcaption className="lgd-chart__head">
        <span className="lgd-chart__title">{label}</span>
        <ChartLegend items={shown.map((item, index) => ({ name: item.name, swatch: <FillSwatch patternId={patternId} index={index} /> }))} />
      </figcaption>
      {yLabel ? <span className="lgd-chart__axis-title">{yLabel}</span> : null}
      <div ref={ref} className="lgd-chart__plot">
        <svg width={width} height={height} aria-hidden="true">
          <ChartPatterns id={patternId} />
          {ticks.map((tick, index) => (
            <g key={tick}>
              <line x1={left} x2={left + plotWidth} y1={y(tick)} y2={y(tick)} className={tick === 0 || index === 0 ? 'lgd-chart__baseline' : 'lgd-chart__grid'} />
              <text x={left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle">
                {tickText[index]}
              </text>
            </g>
          ))}
          {categories.map((category, c) => {
            const start = left + c * band + (band - groupWidth) / 2;
            return (
              <g key={category}>
                {shown.map((item, s) => {
                  const value = item.values[c] ?? 0;
                  const barX = start + s * (barWidth + GAP);
                  const barTop = Math.min(y(value), zero);
                  const centre = barX + barWidth / 2;
                  return (
                    <g key={item.name}>
                      <rect x={barX + 0.5} y={barTop + 0.5} width={barWidth - 1} height={Math.max(0, Math.abs(zero - y(value)) - 1)} {...groundProps(s)} />
                      <rect x={barX + 0.5} y={barTop + 0.5} width={barWidth - 1} height={Math.max(0, Math.abs(zero - y(value)) - 1)} {...fillProps(patternId, s)} />
                      {upright ? (
                        <text x={centre} y={barTop - 6} textAnchor="start" dominantBaseline="middle" transform={`rotate(-90 ${centre} ${barTop - 6})`} className="lgd-chart__value">
                          {formatValue(value, unit, format)}
                        </text>
                      ) : (
                        <text x={centre} y={barTop - 6} textAnchor="middle" className="lgd-chart__value">
                          {formatValue(value, unit, format)}
                        </text>
                      )}
                    </g>
                  );
                })}
                <text x={left + c * band + band / 2} y={top + plotHeight + 18} textAnchor="middle">
                  {category}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {xLabel ? (
        <div className="lgd-chart__axis-foot">
          <span className="lgd-chart__axis-title">{xLabel}</span>
        </div>
      ) : null}
      <ChartTable
        label={label}
        head={[xLabel ?? 'Category', ...shown.map((item) => item.name)]}
        rows={categories.map((category, index) => [category, ...shown.map((item) => formatValue(item.values[index] ?? 0, unit, format))])}
      />
    </figure>
  );
}
