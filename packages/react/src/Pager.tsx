import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { Button } from './Button';
import { cx } from './cx';

/**
 * @purpose Steps through a short, numbered set one at a time: "2 / 3" between a back and a forward button.
 * @category Navigation
 * @use Versions of one thing shown in the same place: regenerated answers, branches of a conversation, pages of a table.
 * @avoid Jumping to any page of a long set. Add a Field or a Select for the page number.
 * @avoid Moving between different pages of the app. Use links.
 * @a11y A group named by `label`. The buttons are named "Previous" and "Next" plus the label in lower case.
 * @a11y The position is read as "2 of 3" and announced when it changes.
 * @a11y At either end the button stays focusable and is marked disabled, so keyboard focus is never lost.
 * @example
 * <Pager label="Answer" page={shown} count={answers.length} onChange={setShown} />
 * @mistake
 * // Arrows with no count: people can't tell how many there are or where they are.
 * <Button aria-label="Next">›</Button>
 */
export interface PagerProps {
  /** Names what is being stepped through, in the singular: "Answer", "Branch", "Page". */
  label: string;
  /** The one shown, counting from 1. */
  page: number;
  /** How many there are. */
  count: number;
  /** Called with the new position. */
  onChange: (page: number) => void;
  /**
   * Disables both buttons, for example while an answer is being written.
   * @default false
   */
  disabled?: boolean;
  className?: string;
}

export function Pager({ label, page, count, onChange, disabled = false, className }: PagerProps) {
  const thing = label.toLowerCase();
  const atStart = disabled || page <= 1;
  const atEnd = disabled || page >= count;
  return (
    <div role="group" aria-label={label} className={cx('lgd-pager', className)}>
      <Button
        size="sm"
        kind="quiet"
        className="lgd-pager__step"
        aria-label={`Previous ${thing}`}
        aria-disabled={atStart || undefined}
        onClick={() => {
          if (!atStart) onChange(page - 1);
        }}
      >
        <CaretLeft aria-hidden="true" />
      </Button>
      <span className="lgd-pager__position lgd-tabular" aria-live="polite">
        <span aria-hidden="true">
          {page} / {count}
        </span>
        <span className="lgd-visually-hidden">
          {label} {page} of {count}
        </span>
      </span>
      <Button
        size="sm"
        kind="quiet"
        className="lgd-pager__step"
        aria-label={`Next ${thing}`}
        aria-disabled={atEnd || undefined}
        onClick={() => {
          if (!atEnd) onChange(page + 1);
        }}
      >
        <CaretRight aria-hidden="true" />
      </Button>
    </div>
  );
}
