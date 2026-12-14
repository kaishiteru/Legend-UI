import { useId, type ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose An outlined surface that groups related content.
 * @category Layout
 * @use One subject: a resource, a suggestion, a list of rows.
 * @use With `flush` when it holds a RowList or LeadList, which bring their own padding.
 * @avoid Nesting a Card in a Card. Use a Section inside, or two Cards side by side.
 * @avoid A shadow. Cards sit on the page; only sheets, toasts and tooltips float.
 * @use `title` to name what the card is about: a heading one step larger than the body text.
 * @use `className="lgd-detail"` on supporting lines under the title, such as when something runs, so the title reads first.
 * @a11y Has no role of its own. Pass `as="section"` or `as="article"` when it needs one.
 * @a11y `title` renders a real heading, level 3 unless `titleLevel` says otherwise, so the card shows in the page outline. With `as="section"` the card is named by it.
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
  /** Names what the card is about. Shown as a heading above the content. */
  title?: string;
  /**
   * The heading level of `title`. Pick the level that fits the page outline.
   * @default 3
   */
  titleLevel?: 2 | 3 | 4;
  children: ReactNode;
  className?: string;
}

export function Card({ as: Tag = 'div', flush = false, title, titleLevel = 3, children, className }: CardProps) {
  const titleId = useId();
  const Heading = `h${titleLevel}` as const;
  return (
    <Tag
      aria-labelledby={title && Tag === 'section' ? titleId : undefined}
      className={cx('lgd-card', flush && 'lgd-card--flush', className)}
    >
      {title ? (
        <Heading id={titleId} className="lgd-card__title">
          {title}
        </Heading>
      ) : null}
      {children}
    </Tag>
  );
}
