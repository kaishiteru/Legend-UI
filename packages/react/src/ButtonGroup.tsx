import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose Joins related buttons into one outlined block.
 * @category Actions
 * @use Two to four actions on the same thing that belong together: Approve and Reject, Previous and Next.
 * @use A toolbar of compact buttons (`size="sm"`).
 * @avoid Choosing one option from a set. That is Segments.
 * @avoid Unrelated actions. Space them with `lgd-actions` instead.
 * @avoid More than one `primary` inside.
 * @a11y A group with an accessible name. Each button stays a separate Tab stop.
 * @a11y Buttons share borders, so the focus ring is raised above its neighbours.
 * @example
 * <ButtonGroup label="Page">
 *   <Button>Previous</Button>
 *   <Button>Next</Button>
 * </ButtonGroup>
 * @mistake
 * // Used as a switch between views: nothing shows which one is selected.
 * <ButtonGroup label="View">
 *   <Button onClick={showList}>List</Button>
 *   <Button onClick={showRack}>Rack</Button>
 * </ButtonGroup>
 */
export interface ButtonGroupProps {
  /** Accessible name for the group. */
  label: string;
  /** Buttons or LinkButtons. */
  children: ReactNode;
  className?: string;
}

export function ButtonGroup({ label, children, className }: ButtonGroupProps) {
  return (
    <div role="group" aria-label={label} className={cx('lgd-button-group', className)}>
      {children}
    </div>
  );
}
