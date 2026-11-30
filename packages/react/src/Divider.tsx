import { cx } from './cx';

/**
 * @purpose A line that separates two groups of content: a hairline, or a strip of slashes.
 * @category Display
 * @use Between groups inside one card or toolbar, when spacing alone does not show the break.
 * @use `kind="slashed"` for a more technical break: between the major parts of a landing page, under a Hero, or to close a log or report.
 * @avoid Slashed dividers inside dense lists and forms. There, a hairline is calmer.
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
  /**
   * `line` is a 1px hairline; `slashed` is an 8px strip of diagonal slashes.
   * @default "line"
   */
  kind?: 'line' | 'slashed';
  className?: string;
}

export function Divider({ orientation = 'horizontal', kind = 'line', className }: DividerProps) {
  const classes = cx('lgd-divider', kind === 'slashed' && 'lgd-divider--slashed', className);
  if (orientation === 'vertical') {
    return <span role="separator" aria-orientation="vertical" className={cx(classes, 'lgd-divider--vertical')} />;
  }
  return <hr className={classes} />;
}
