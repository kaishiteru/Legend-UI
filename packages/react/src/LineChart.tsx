import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ChartLegend, ChartTable, LineSwatch, MAX_SERIES, Marker, formatValue, lineClass, niceTicks, scale, textWidth, useWidth } from './chart';
import { cx } from './cx';

/**
 * @purpose Values over an ordered axis, such as time, as thin lines on a hairline grid.
 * @category Charts
 * @use A trend people read over time: CPU by hour, cost by month, resources owned by week.
 * @use Up to three series. They differ by line style and marker shape (solid and circle, dashed and square, dotted and triangle) in every theme. A filled theme adds a colour to each.
 * @use `unit` for the values and `yLabel` to name the axis and its unit: "CPU (%)".
 * @avoid Categories with no order. Use a BarChart or a BarList.
 * @avoid More than three series. Split the chart, or show the top three and say what was left out.
 * @a11y The plot is a focusable group: arrow keys, Home and End move a boxed label from point to point, and each move is announced.
 * @a11y A hidden table holds every value, so nothing is only in the picture.
 * @a11y The legend draws each series' line and marker, so it matches without colour.
 * @example
 * <LineChart
 *   label="CPU and memory"
 *   unit="%"
 *   yLabel="Use (%)"
 *   xLabel="Hour"
 *   categories={['09', '10', '11', '12']}
 *   series={[
 *     { name: 'cpu', values: [40, 52, 61, 71] },
 *     { name: 'memory', values: [30, 32, 33, 35] },
 *   ]}
 * />
 * @mistake
 * // No unit and no axis title: 71 of what?
 * <LineChart label="Load" categories={hours} series={[{ name: 'cpu', values }]} />
 */
export interface LineChartProps {
  /** Names the chart. Shown as its title. */
  label: string;
  /** The points along the x axis, in order: hours, days, months. */
  categories: ReadonlyArray<string>;
  /** Up to three series, each with one value per category. */
  series: ReadonlyArray<{ name: string; values: ReadonlyArray<number> }>;
  /** A short unit after each value: "%", " ms". */
  unit?: string;
  /** Names the y axis and its unit: "CPU (%)". */
  yLabel?: string;
  /** Names the x axis: "Hour". */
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

const TOP = 12;
const RIGHT = 16;
const BOTTOM = 28;

export function LineChart({ label, categories, series, unit, yLabel, xLabel, height = 240, format, className }: LineChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const [active, setActive] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const shown = series.slice(0, MAX_SERIES);
  const count = categories.length;
  const values = shown.flatMap((item) => item.values);
  const ticks = niceTicks(Math.min(0, ...values), Math.max(0, ...values));
  const tickText = ticks.map((tick) => formatValue(tick, '', format));
  const left = Math.max(...tickText.map(textWidth)) + 12;
  const plotWidth = Math.max(1, width - left - RIGHT);
  const plotHeight = Math.max(1, height - TOP - BOTTOM);
  const x = (index: number) => (count <= 1 ? left + plotWidth / 2 : left + (index * plotWidth) / (count - 1));
  const y = scale([ticks[0], ticks[ticks.length - 1]], [TOP + plotHeight, TOP]);
  const labelStep = Math.max(1, Math.ceil((count * 48) / plotWidth));

  const reading = active ?? count - 1;
  const describe = (index: number) =>
    `${categories[index]}: ${shown.map((item) => `${item.name} ${formatValue(item.values[index], unit, format)}`).join(', ')}`;

  function move(next: number) {
    const index = Math.min(count - 1, Math.max(0, next));
    setActive(index);
    setAnnouncement(describe(index));
  }

  function onKeyDown(event: KeyboardEvent) {
    const keys: Record<string, number> = { ArrowRight: reading + 1, ArrowLeft: reading - 1, Home: 0, End: count - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    move(keys[event.key]);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (count < 2) return;
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left;
    setActive(Math.min(count - 1, Math.max(0, Math.round(((offset - left) / plotWidth) * (count - 1)))));
  }

  // The boxed label sits beside the guide line, never on the points it describes: to the right of it in the
  // left half of the chart, and to the left of it in the right half.
  // Anchoring the edge nearest the guide keeps the gap exact, whatever the label's width.
  const tipPlace =
    x(reading) > left + plotWidth / 2 ? { right: width - x(reading) + 12, top: TOP } : { left: x(reading) + 12, top: TOP };
  // On a narrow plot a floating label would cover the lines, so the reading sits above the plot instead.
  const narrow = plotWidth < 400;
  const tip =
    count > 0 ? (
      <div className={cx('lgd-chart__tip', narrow && 'lgd-chart__tip--static')} style={narrow ? undefined : tipPlace} aria-hidden="true">
        <span className="lgd-chart__tip-head">{categories[reading]}</span>
        {shown.map((item, index) => (
          <span key={item.name} className="lgd-chart__tip-row">
            <LineSwatch index={index} />
            {item.name} <strong>{formatValue(item.values[reading], unit, format)}</strong>
          </span>
        ))}
      </div>
    ) : null;

  return (
    <figure className={cx('lgd-chart lgd-line-chart', className)}>
      <figcaption className="lgd-chart__head">
        <span className="lgd-chart__title">{label}</span>
        <ChartLegend items={shown.map((item, index) => ({ name: item.name, swatch: <LineSwatch index={index} /> }))} />
      </figcaption>
      {narrow ? tip : null}
      {yLabel ? <span className="lgd-chart__axis-title">{yLabel}</span> : null}
      <div
        ref={ref}
        role="group"
        aria-label={`${label}. Use the arrow keys to read each point.`}
        tabIndex={0}
        className="lgd-chart__plot"
        onKeyDown={onKeyDown}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setActive(null)}
      >
        <svg width={width} height={height} aria-hidden="true">
          {ticks.map((tick, index) => (
            <g key={tick}>
              <line x1={left} x2={left + plotWidth} y1={y(tick)} y2={y(tick)} className={index === 0 ? 'lgd-chart__baseline' : 'lgd-chart__grid'} />
              <text x={left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle">
                {tickText[index]}
              </text>
            </g>
          ))}
          {categories.map((category, index) =>
            index % labelStep === 0 || index === count - 1 ? (
              <text key={category} x={x(index)} y={TOP + plotHeight + 18} textAnchor="middle">
                {category}
              </text>
            ) : null,
          )}
          {count > 0 ? <line x1={x(reading)} x2={x(reading)} y1={TOP} y2={TOP + plotHeight} className="lgd-chart__guide" /> : null}
          {shown.map((item, index) => (
            <path
              key={item.name}
              d={item.values.map((value, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join('')}
              className={lineClass(index)}
            />
          ))}
          {shown.map((item, index) =>
            item.values[reading] === undefined ? null : <Marker key={item.name} index={index} x={x(reading)} y={y(item.values[reading])} />,
          )}
        </svg>
        {narrow ? null : tip}
      </div>
      {xLabel ? (
        <div className="lgd-chart__axis-foot">
          <span className="lgd-chart__axis-title">{xLabel}</span>
        </div>
      ) : null}
      <p className="lgd-visually-hidden" aria-live="polite">
        {announcement}
      </p>
      <ChartTable
        label={label}
        head={[xLabel ?? 'Point', ...shown.map((item) => item.name)]}
        rows={categories.map((category, index) => [category, ...shown.map((item) => formatValue(item.values[index], unit, format))])}
      />
    </figure>
  );
}
