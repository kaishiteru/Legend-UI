import { useId, type CSSProperties } from 'react';
import { formatValue } from './chart';
import { cx } from './cx';

/**
 * @purpose A ranked list where each row has a label, an outlined bar and its value written out.
 * @category Charts
 * @use Comparing a handful of things by one number: cost by team, resources by region, errors by service.
 * @use Biggest first, unless the order itself means something, such as days of the week.
 * @avoid More than about ten rows. Show the top ten and link to a Table.
 * @avoid Values that do not share a unit or a scale.
 * @a11y A list named by its label. Each row reads as its label then its value; the bar is hidden from screen readers.
 * @a11y Bars follow the chart rule: the value is written as a number. The theme draws the track: outlined with an inset fill, or a filled band.
 * @example
 * <BarList
 *   label="Monthly cost by team"
 *   unit=" $"
 *   items={[
 *     { label: 'Checkout', value: 1180 },
 *     { label: 'Payments', value: 412 },
 *   ]}
 * />
 * @mistake
 * // Bars with no values: people can see Checkout is bigger, but not by how much.
 * <BarList label="Cost" items={items} format={() => ''} />
 */
export interface BarListProps {
  /** Names the list. */
  label: string;
  /** The rows, in the order shown. */
  items: ReadonlyArray<{ label: string; value: number; href?: string }>;
  /** The value a full bar stands for. Defaults to the largest value. */
  max?: number;
  /** A short unit after each value: "%", " ms". */
  unit?: string;
  /** Formats each value. Defaults to the reader's number format. */
  format?: (value: number) => string;
  className?: string;
}

export function BarList({ label, items, max, unit, format, className }: BarListProps) {
  const id = useId();
  const top = max ?? Math.max(0, ...items.map((item) => item.value));
  return (
    <div className={cx('lgd-bar-list', className)}>
      <p id={id} className="lgd-bar-list__title">
        {label}
      </p>
      <ul role="list" aria-labelledby={id} className="lgd-bar-list__items">
        {items.map((item) => {
          const fraction = top > 0 ? Math.min(1, Math.max(0, item.value / top)) : 0;
          return (
            <li key={item.label} className="lgd-bar-list__item">
              <span className="lgd-bar-list__label">
                {item.href ? (
                  <a href={item.href} className="lgd-bar-list__link">
                    {item.label}
                  </a>
                ) : (
                  item.label
                )}
              </span>
              <span className="lgd-bar-list__value lgd-tabular">{formatValue(item.value, unit, format)}</span>
              <span className="lgd-bar-list__track" aria-hidden="true">
                <span className="lgd-bar-list__fill" style={{ '--_bar-fraction': fraction } as CSSProperties} />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
