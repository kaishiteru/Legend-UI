import { CalendarBlank, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from './Button';
import { FieldMessage } from './Field';
import { cx } from './cx';

// Dates travel as "YYYY-MM-DD" strings, read and written in local time, so no time zone shifts a day.
const pad = (n: number) => String(n).padStart(2, '0');
export const toIsoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export function fromIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
function addMonths(date: Date, months: number) {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), last));
}
/** Monday is 0. */
const weekday = (date: Date) => (date.getDay() + 6) % 7;

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const longDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const monthYear = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });

/**
 * @purpose Picks one day from a calendar that opens from a field-like button.
 * @category Inputs
 * @use A day in the near past or future: snooze until, report from, expires on.
 * @use `min` and `max` to keep the choice inside a window; days outside it can be seen but not picked.
 * @avoid A date far away, such as a year of creation. Use a Field, so people type it.
 * @avoid A date and a time. Add a separate time Select beside it.
 * @a11y The button is named by the label and the chosen date ("Snooze until 3 Mar 2026"), and says it opens a dialog.
 * @a11y The calendar is a grid: arrow keys move by day and week, Page Up and Page Down by month, Home and End to the week's ends, Enter picks, Escape closes.
 * @a11y Each day is named in full ("Tuesday 3 March 2026"); today is marked with `aria-current` and an underline, the chosen day with `aria-selected` and a fill.
 * @a11y On a phone the calendar rises from the bottom edge, wide enough for 44px days.
 * @example
 * <DatePicker label="Snooze until" value={until} onChange={setUntil} min={today} hint="The resource comes back to this list on that day." />
 * @mistake
 * // A free-text field for a date: "03/04" means March to some people and April to others.
 * <Field label="Snooze until" placeholder="dd/mm/yyyy" />
 */
export interface DatePickerProps {
  /** Names the date. Always shown. */
  label: string;
  /** The chosen day as "YYYY-MM-DD", or an empty string for none. */
  value: string;
  /** Called with the chosen day as "YYYY-MM-DD". */
  onChange: (value: string) => void;
  /** The earliest day that can be picked, as "YYYY-MM-DD". */
  min?: string;
  /** The latest day that can be picked, as "YYYY-MM-DD". */
  max?: string;
  /**
   * Shown in the button while no day is chosen.
   * @default "Choose a date"
   */
  placeholder?: string;
  /** Help that stays visible under the button. */
  hint?: ReactNode;
  /** What is wrong and how to fix it. Replaces the hint. */
  error?: ReactNode;
  /**
   * Disables the button.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function DatePicker({ label, value, onChange, min, max, placeholder = 'Choose a date', hint, error, disabled = false, className }: DatePickerProps) {
  const labelId = useId();
  const triggerId = useId();
  const monthId = useId();
  const messageId = `${triggerId}-message`;
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(false);
  const [open, setOpen] = useState(false);
  const chosen = fromIsoDate(value);
  const [focusDay, setFocusDay] = useState<Date>(() => chosen ?? new Date());
  const lowest = min ? fromIsoDate(min) : null;
  const highest = max ? fromIsoDate(max) : null;
  const allowed = (date: Date) => (!lowest || date >= lowest) && (!highest || date <= highest);
  const today = toIsoDate(new Date());

  function show() {
    setFocusDay(chosen ?? (lowest && new Date() < lowest ? lowest : new Date()));
    moveFocus.current = true;
    setOpen(true);
  }

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function pick(date: Date) {
    if (!allowed(date)) return;
    onChange(toIsoDate(date));
    close();
  }

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      place(element);
    } else if (!open && element.open) element.close();
  }, [open]);

  useEffect(() => {
    const element = dialog.current;
    return () => {
      if (element?.open) element.close();
    };
  }, []);

  // From tablet up, the calendar hangs under the button, or above it when there is no room below.
  // The phone layout ignores these two values.
  function place(element: HTMLDialogElement) {
    const anchor = trigger.current?.getBoundingClientRect();
    if (!anchor) return;
    const { width, height } = element.getBoundingClientRect();
    const gap = 8;
    const below = anchor.bottom + gap + height <= window.innerHeight;
    const top = below ? anchor.bottom + gap : Math.max(gap, anchor.top - gap - height);
    const left = Math.max(gap, Math.min(anchor.left, window.innerWidth - width - gap * 2));
    element.style.setProperty('--lgd-anchor-top', `${top}px`);
    element.style.setProperty('--lgd-anchor-left', `${left}px`);
  }

  // Keyboard moves carry focus to the new day; clicks on the month buttons leave it where it is.
  useEffect(() => {
    if (!open || !moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-date="${toIsoDate(focusDay)}"]`)?.focus();
  }, [open, focusDay]);

  function handleKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focusDay, -1),
      ArrowRight: () => addDays(focusDay, 1),
      ArrowUp: () => addDays(focusDay, -7),
      ArrowDown: () => addDays(focusDay, 7),
      Home: () => addDays(focusDay, -weekday(focusDay)),
      End: () => addDays(focusDay, 6 - weekday(focusDay)),
      PageUp: () => addMonths(focusDay, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focusDay, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    moveFocus.current = true;
    setFocusDay(move());
  }

  // The weeks of the month in view, Monday first. Days of other months are left empty.
  const first = new Date(focusDay.getFullYear(), focusDay.getMonth(), 1);
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells: Array<Date | null> = [
    ...Array.from({ length: weekday(first) }, () => null),
    ...Array.from({ length: count }, (_, index) => new Date(first.getFullYear(), first.getMonth(), index + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));
  const focusIso = toIsoDate(focusDay);

  return (
    <div className={cx('lgd-field lgd-date-picker', className)}>
      <span id={labelId} className="lgd-field__label">
        {label}
      </span>
      <button
        ref={trigger}
        id={triggerId}
        type="button"
        className={cx('lgd-date-picker__trigger', !chosen && 'lgd-date-picker__trigger--empty')}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${triggerId}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        onClick={show}
      >
        <span className="lgd-date-picker__text">{chosen ? shortDate.format(chosen) : placeholder}</span>
        <CalendarBlank aria-hidden="true" />
      </button>
      <FieldMessage id={messageId} hint={hint} error={error} />

      <dialog
        ref={dialog}
        aria-label={label}
        className="lgd-date-picker__dialog"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={(event) => {
          if (open && !event.currentTarget.open) setOpen(false);
        }}
        onClick={(event) => {
          // A click on the dialog element itself is a click on the backdrop.
          if (event.target === event.currentTarget) close();
        }}
      >
        {open ? (
          <div className="lgd-calendar">
            <div className="lgd-calendar__head">
              <Button
                kind="quiet"
                className="lgd-calendar__nav"
                aria-label="Previous month"
                onClick={() => setFocusDay(addMonths(focusDay, -1))}
              >
                <CaretLeft aria-hidden="true" />
              </Button>
              <span id={monthId} className="lgd-calendar__month" aria-live="polite">
                {monthYear.format(first)}
              </span>
              <Button kind="quiet" className="lgd-calendar__nav" aria-label="Next month" onClick={() => setFocusDay(addMonths(focusDay, 1))}>
                <CaretRight aria-hidden="true" />
              </Button>
            </div>
            <table ref={grid} role="grid" aria-labelledby={monthId} className="lgd-calendar__grid" onKeyDown={handleKeyDown}>
              <thead>
                <tr>
                  {WEEKDAYS.map((name) => (
                    <th key={name} scope="col" abbr={name}>
                      <span aria-hidden="true">{name.slice(0, 2)}</span>
                      <span className="lgd-visually-hidden">{name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, row) => (
                  <tr key={row}>
                    {week.map((date, column) => {
                      if (!date) return <td key={column} />;
                      const iso = toIsoDate(date);
                      const selected = iso === value;
                      const blocked = !allowed(date);
                      return (
                        <td key={column} aria-selected={selected}>
                          <button
                            type="button"
                            data-date={iso}
                            tabIndex={iso === focusIso ? 0 : -1}
                            className={cx('lgd-calendar__day lgd-tabular', selected && 'lgd-calendar__day--selected')}
                            aria-label={longDate.format(date)}
                            aria-current={iso === today ? 'date' : undefined}
                            aria-disabled={blocked || undefined}
                            onClick={() => pick(date)}
                            onFocus={() => {
                              if (iso !== focusIso) setFocusDay(date);
                            }}
                          >
                            {date.getDate()}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
