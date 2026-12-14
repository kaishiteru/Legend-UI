// Shared by the charts: scales, round axis ticks, the series styles and the fill patterns.
// Series differ by shape (line style, marker, fill pattern). A theme may also give each its own colour and fill it.
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

/** Line charts and bar charts show at most this many series; donuts at most five slices. */
export const MAX_SERIES = 3;
export const MAX_SLICES = 5;

/** Round values for an axis: 0, 25, 50, 75, 100 rather than 0, 23.7, 47.4 and so on. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  const low = Math.min(min, max);
  let high = Math.max(min, max);
  if (high === low) high = low + 1;
  const rough = (high - low) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const residual = rough / magnitude;
  const step = (residual > 5 ? 10 : residual > 2 ? 5 : residual > 1 ? 2 : 1) * magnitude;
  const start = Math.floor(low / step) * step;
  const end = Math.ceil(high / step) * step;
  const ticks: number[] = [];
  for (let value = start; value <= end + step / 2; value += step) ticks.push(Number(value.toFixed(10)));
  return ticks;
}

/** Maps a value in `domain` to a position in `range`. */
export function scale(domain: [number, number], range: [number, number]) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  return (value: number) => r0 + (value - d0) * k;
}

/** A value as people read it, with its unit: "71%", "1.2k ms". */
export function formatValue(value: number, unit = '', format?: (value: number) => string): string {
  const text = format ? format(value) : new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value);
  return `${text}${unit}`;
}

/** The width of an element, kept up to date. Falls back before the first measure and where there is no layout. */
export function useWidth<T extends HTMLElement>(fallback: number): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      if (element.clientWidth > 0) setWidth(element.clientWidth);
    };
    measure();
    if (typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** A rough width for a caption-sized label, to leave room for axis text. */
export const textWidth = (text: string) => text.length * 7;

/** Line series: 0 solid, 1 dashed, 2 dotted. */
export const lineClass = (index: number) => `lgd-chart__line lgd-chart__line--${index}`;

/** A hollow marker whose shape names the series: circle, square, triangle. */
export function Marker({ index, x, y }: { index: number; x: number; y: number }) {
  const className = `lgd-chart__marker lgd-chart__marker--${index}`;
  if (index === 1) return <rect x={x - 4} y={y - 4} width={8} height={8} className={className} />;
  if (index === 2) return <path d={`M${x} ${y - 5}L${x + 5} ${y + 4}L${x - 5} ${y + 4}Z`} className={className} />;
  return <circle cx={x} cy={y} r={4} className={className} />;
}

/** Fills in order: solid, hatched, outline, dotted, cross-hatched. */
export const FILLS = ['solid', 'hatch', 'outline', 'dots', 'cross'] as const;

export function fillProps(patternId: string, index: number) {
  const fill = FILLS[index % FILLS.length];
  const className = `lgd-chart__fill lgd-chart__fill--${fill}`;
  return fill === 'solid' || fill === 'outline' ? { className } : { className, fill: `url(#${patternId}-${fill})` };
}

/** The plain shape under a fill. Clear in a theme that draws patterns; the series colour in one that fills. */
export const groundProps = (index: number) => ({ className: `lgd-chart__ground lgd-chart__ground--${FILLS[index % FILLS.length]}` });

/** The patterns behind hatched, dotted and cross-hatched fills. Render once per chart, inside its svg. */
export function ChartPatterns({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="6" className="lgd-chart__pattern lgd-chart__pattern--hatch" />
      </pattern>
      <pattern id={`${id}-dots`} width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="2.5" cy="2.5" r="1.1" className="lgd-chart__pattern lgd-chart__pattern--dot" />
      </pattern>
      <pattern id={`${id}-cross`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="6" className="lgd-chart__pattern lgd-chart__pattern--cross" />
        <line x1="0" y1="0" x2="6" y2="0" className="lgd-chart__pattern lgd-chart__pattern--cross" />
      </pattern>
    </defs>
  );
}

/** A small sample of a line series, for the legend. */
export function LineSwatch({ index }: { index: number }) {
  return (
    <svg width="28" height="12" viewBox="0 0 28 12" aria-hidden="true" className="lgd-chart__swatch">
      <line x1="0" y1="6" x2="28" y2="6" className={lineClass(index)} />
      <Marker index={index} x={14} y={6} />
    </svg>
  );
}

/** A small sample of a bar or slice fill, for the legend. Needs the chart's ChartPatterns on the page. */
export function FillSwatch({ patternId, index }: { patternId: string; index: number }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="lgd-chart__swatch">
      <rect x="0.5" y="0.5" width="11" height="11" {...groundProps(index)} />
      <rect x="0.5" y="0.5" width="11" height="11" {...fillProps(patternId, index)} />
    </svg>
  );
}

export function ChartLegend({ items }: { items: ReadonlyArray<{ name: string; swatch: ReactNode; value?: string }> }) {
  return (
    <ul role="list" className="lgd-chart__legend">
      {items.map((item) => (
        <li key={item.name} className="lgd-chart__legend-item">
          {item.swatch}
          <span>{item.name}</span>
          {item.value ? <span className="lgd-chart__legend-value lgd-tabular">{item.value}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/** The data as a table, for screen readers. Every chart has one, so nothing is only in the picture. */
export function ChartTable({
  label,
  head,
  rows,
}: {
  label: string;
  head: ReadonlyArray<string>;
  rows: ReadonlyArray<ReadonlyArray<string>>;
}) {
  // The table sits inside the hidden box, not on it: a table ignores a 1px width and would push the page wider.
  return (
    <div className="lgd-visually-hidden">
      <table>
        <caption>{label}</caption>
        <thead>
          <tr>
            {head.map((cell, index) => (
              <th key={`${cell}-${index}`} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={c} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={c}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
