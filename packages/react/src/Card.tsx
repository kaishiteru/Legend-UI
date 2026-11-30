import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose An outlined surface that groups related content.
 * @category Layout
 * @use One subject: a resource, a suggestion, a list of rows.
 * @use With `flush` when it holds a RowList or LeadList, which bring their own padding.
 * @avoid Nesting a Card in a Card. Use a Section inside, or two Cards side by side.
 * @avoid A shadow. Cards sit on the page; only sheets, toasts and tooltips float.
 * @a11y Has no role of its own. Pass `as="section"` or `as="article"` when it needs one.
 * @example
 * <Card flush>
 *   <RowList label="Unowned resources">
 *     <Row name="vol-0a31f2" detail="EBS volume" />
 *   </RowList>
 * </Card>
 * @mistake
 * // Padding doubled: the card pads, then the rows pad again.
 * <Card>
 *   <RowList label="Resources">...</RowList>
 * </Card>
 */
export interface CardProps {
  /**
   * The element to render.
   * @default "div"
   */
  as?: 'div' | 'section' | 'article' | 'li';
  /**
   * Removes the 16px padding, for content that pads itself.
   * @default false
   */
  flush?: boolean;
  children: ReactNode;
  className?: string;
}

export function Card({ as: Tag = 'div', flush = false, children, className }: CardProps) {
  return <Tag className={cx('lgd-card', flush && 'lgd-card--flush', className)}>{children}</Tag>;
}
