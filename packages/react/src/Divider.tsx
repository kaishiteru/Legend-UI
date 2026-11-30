import { cx } from './cx';

/**
 * @purpose A hairline that separates two groups of content.
 * @category Display
 * @use Between groups inside one card or toolbar, when spacing alone does not show the break.
 * @avoid Between Sections. The 32px gap already separates them.
 * @avoid Between rows. RowList, LeadList and Accordion draw their own.
 * @avoid Adding space. A divider has no margin; the parent's `gap` sets the distance.
 * @a11y Horizontal renders an `hr`; vertical renders a `separator` with its orientation.
 * @a11y Decorative: it never carries meaning that the structure does not.
 * @example
 * <Card>
 *   <p>Owner: Dana Okafor</p>
 *   <Divider />
 *   <p>Cost: $412 a month</p>
 * </Card>
 * @mistake
 * // Used for spacing, with a margin that doubles the parent's gap.
 * <Divider className="my-6" />
 */
export interface DividerProps {
  /**
   * `vertical` goes between items in a row and stretches to their height.
   * @default "horizontal"
   */
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Divider({ orientation = 'horizontal', className }: DividerProps) {
  if (orientation === 'vertical') {
    return <span role="separator" aria-orientation="vertical" className={cx('lgd-divider lgd-divider--vertical', className)} />;
  }
  return <hr className={cx('lgd-divider', className)} />;
}
