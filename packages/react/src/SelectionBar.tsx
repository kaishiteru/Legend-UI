import type { ReactNode } from 'react';
import { Button, ButtonSizeContext } from './Button';
import { cx } from './cx';

/**
 * @purpose Shows how many items are selected and what can be done with them.
 * @category Inputs
 * @use Under a list with Checkboxes, once at least one row is picked.
 * @use Put the one likely action in `children`; put the rest in `otherActions`.
 * @avoid Showing it with nothing selected. It renders nothing when `count` is 0.
 * @avoid A destructive action as the main action. Keep it under "Other actions", behind a ConfirmSheet.
 * @a11y A region named "Selection". The count is announced politely as it changes.
 * @use Compact by design: its buttons are the small size unless one sets its own `size`.
 * @a11y Secondary actions sit under a visible "Other actions" heading.
 * @a11y The small buttons keep a 44px touch target.
 * @example
 * <SelectionBar
 *   count={picked.length}
 *   onClear={clear}
 *   otherActions={<Button onClick={snooze}>Snooze for 30 days</Button>}
 * >
 *   <Button kind="primary" onClick={ask}>Ask suggested owners</Button>
 * </SelectionBar>
 * @mistake
 * // Five equal buttons in a row: nothing says which one is the usual next step.
 * <SelectionBar count={2} onClear={clear}>
 *   <Button>Ask</Button><Button>Snooze</Button><Button>Tag</Button><Button>Export</Button><Button>Delete</Button>
 * </SelectionBar>
 */
export interface SelectionBarProps {
  /** How many items are selected. Renders nothing at 0. */
  count: number;
  /** Clears the selection. */
  onClear: () => void;
  /** The main action for the selection. */
  children: ReactNode;
  /** Secondary actions, shown under an "Other actions" heading. */
  otherActions?: ReactNode;
  /**
   * Accessible name of the region.
   * @default "Selection"
   */
  label?: string;
  className?: string;
}

export function SelectionBar({ count, onClear, children, otherActions, label = 'Selection', className }: SelectionBarProps) {
  if (count <= 0) return null;
  return (
    <ButtonSizeContext.Provider value="sm">
      <section aria-label={label} className={cx('lgd-selection-bar', className)}>
        <div className="lgd-selection-bar__summary">
          <p className="lgd-selection-bar__count lgd-tabular" role="status">
            {count} selected
          </p>
          <Button kind="quiet" onClick={onClear}>
            Clear
          </Button>
        </div>
        <div className="lgd-selection-bar__actions">{children}</div>
        {otherActions ? (
          <div className="lgd-selection-bar__other">
            <h3 className="lgd-selection-bar__heading">Other actions</h3>
            <div className="lgd-selection-bar__actions">{otherActions}</div>
          </div>
        ) : null}
      </section>
    </ButtonSizeContext.Provider>
  );
}
