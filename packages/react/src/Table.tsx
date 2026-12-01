import { CaretDown, CaretUp, CaretUpDown } from '@phosphor-icons/react';
import { useMemo, useState, type ReactNode } from 'react';
import { Checkbox } from './Checkbox';
import { cx } from './cx';

/** One column of a Table. */
export interface TableColumn<T> {
  /** The field of the row this column shows and sorts by. */
  key: Extract<keyof T, string>;
  /** The column heading. */
  label: string;
  /** Right-aligned with tabular figures, for numbers that are compared down the column. */
  numeric?: boolean;
  /** The heading becomes a button that sorts by this column. */
  sortable?: boolean;
  /** Renders the cell. Sorting still uses the raw field. */
  render?: (row: T) => ReactNode;
}

type Direction = 'ascending' | 'descending';

/**
 * @purpose Rows of records compared across the same columns: resources, owners, costs, events.
 * @category Display
 * @use Data people scan, compare and sort, with more than two or three fields per record.
 * @use `numeric` on columns of numbers, so they right-align and line up digit by digit.
 * @use `selected` and `onSelectedChange` with a SelectionBar for bulk actions.
 * @avoid Two fields or fewer. Use a RowList, which reads better on a phone.
 * @avoid Layout. A table is for data, never for placing things side by side.
 * @avoid Actions in every row. Make the name a link, or use selection and a SelectionBar.
 * @a11y A real `table` with a caption and column headers. A sortable heading is a button, and the sorted column has `aria-sort`.
 * @a11y The table scrolls sideways inside a focusable, labelled region, so it works at 320px and by keyboard; the first column stays pinned.
 * @a11y Each row's checkbox is named after the row, and the header checkbox selects every row.
 * @example
 * <Table
 *   label="Unowned resources"
 *   defaultSort={{ key: 'cost', direction: 'descending' }}
 *   columns={[
 *     { key: 'name', label: 'Name', sortable: true },
 *     { key: 'region', label: 'Region' },
 *     { key: 'cost', label: 'Cost a month ($)', numeric: true, sortable: true },
 *   ]}
 *   rows={resources}
 * />
 * @mistake
 * // Numbers left-aligned and in body figures: the digits never line up, so nothing compares.
 * <Table label="Costs" columns={[{ key: 'cost', label: 'Cost' }]} rows={rows} />
 */
export interface TableProps<T extends { id: string }> {
  /** Names the table. Used as its caption and the name of its scroll region. */
  label: string;
  /** The columns, in order. The first one names each row and stays pinned when the table scrolls. */
  columns: ReadonlyArray<TableColumn<T>>;
  /** The rows. Each needs a unique `id`. */
  rows: ReadonlyArray<T>;
  /** The column and direction to sort by at first. */
  defaultSort?: { key: Extract<keyof T, string>; direction: Direction };
  /** The ids of the selected rows. Turns on selection. */
  selected?: ReadonlyArray<string>;
  /** Called with the new list of selected ids. */
  onSelectedChange?: (ids: string[]) => void;
  /**
   * Shown when there are no rows.
   * @default "Nothing to show."
   */
  emptyText?: string;
  className?: string;
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true, sensitivity: 'base' });
}

export function Table<T extends { id: string }>({
  label,
  columns,
  rows,
  defaultSort,
  selected,
  onSelectedChange,
  emptyText = 'Nothing to show.',
  className,
}: TableProps<T>) {
  const [sort, setSort] = useState<{ key: string; direction: Direction } | null>(defaultSort ?? null);
  const selectable = !!onSelectedChange;
  const chosen = new Set(selected ?? []);

  const ordered = useMemo(() => {
    if (!sort) return rows;
    const factor = sort.direction === 'ascending' ? 1 : -1;
    return [...rows].sort((a, b) => factor * compare(a[sort.key as keyof T], b[sort.key as keyof T]));
  }, [rows, sort]);

  const allChosen = rows.length > 0 && rows.every((row) => chosen.has(row.id));
  const someChosen = rows.some((row) => chosen.has(row.id));
  const nameOf = (row: T) => String(row[columns[0].key] ?? row.id);

  function toggleSort(key: string) {
    setSort((now) =>
      now?.key === key ? { key, direction: now.direction === 'ascending' ? 'descending' : 'ascending' } : { key, direction: 'ascending' },
    );
  }

  function toggleRow(id: string) {
    onSelectedChange?.(chosen.has(id) ? [...chosen].filter((item) => item !== id) : [...chosen, id]);
  }

  return (
    <div role="region" aria-label={label} tabIndex={0} className={cx('lgd-table', selectable && 'lgd-table--selectable', className)}>
      <table className="lgd-table__table">
        <caption className="lgd-visually-hidden">{label}</caption>
        <thead>
          <tr>
            {selectable ? (
              <th scope="col" className="lgd-table__select">
                <Checkbox
                  label="Select all rows"
                  hideLabel
                  checked={allChosen}
                  indeterminate={someChosen && !allChosen}
                  onChange={() => onSelectedChange?.(allChosen ? [] : rows.map((row) => row.id))}
                />
              </th>
            ) : null}
            {columns.map((column) => {
              const sorted = sort?.key === column.key ? sort.direction : undefined;
              const Icon = sorted === 'ascending' ? CaretUp : sorted === 'descending' ? CaretDown : CaretUpDown;
              return (
                <th key={column.key} scope="col" aria-sort={sorted} className={cx(column.numeric && 'lgd-table__num')}>
                  {column.sortable ? (
                    <button type="button" className="lgd-table__sort" onClick={() => toggleSort(column.key)}>
                      {column.label}
                      <Icon aria-hidden="true" className="lgd-table__sort-icon" />
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {ordered.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="lgd-table__empty">
                {emptyText}
              </td>
            </tr>
          ) : (
            ordered.map((row) => (
              <tr key={row.id} data-selected={chosen.has(row.id) ? '' : undefined}>
                {selectable ? (
                  <td className="lgd-table__select">
                    <Checkbox label={`Select ${nameOf(row)}`} hideLabel checked={chosen.has(row.id)} onChange={() => toggleRow(row.id)} />
                  </td>
                ) : null}
                {columns.map((column, index) => {
                  const content = column.render ? column.render(row) : String(row[column.key] ?? '');
                  const Cell = index === 0 ? 'th' : 'td';
                  return (
                    <Cell key={column.key} scope={index === 0 ? 'row' : undefined} className={cx(column.numeric && 'lgd-table__num')}>
                      {content}
                    </Cell>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
