import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose A list of Rows, with a hairline between each.
 * @category Display
 * @use Around Rows, usually inside a flush Card.
 * @avoid Mixing Rows and LeadRows in one list.
 * @a11y Renders a list, so a screen reader announces how many items it has.
 * @example
 * <RowList label="Unowned resources">
 *   <Row name="vol-0a31f2" detail="EBS volume" />
 *   <Row name="db-replica-7" detail="RDS instance" />
 * </RowList>
 * @mistake
 * // Rows outside a RowList lose list semantics and their dividers.
 * <div>
 *   <Row name="vol-0a31f2" />
 * </div>
 */
export interface RowListProps {
  /** Accessible name for the list, when no visible heading labels it. */
  label?: string;
  children: ReactNode;
  className?: string;
}

export function RowList({ label, children, className }: RowListProps) {
  return (
    <ul role="list" aria-label={label} className={cx('lgd-row-list', className)}>
      {children}
    </ul>
  );
}

/**
 * @purpose One item in a list: a name first, then detail, then metadata.
 * @category Display
 * @use Things you scan and pick from: resources, people, alerts.
 * @use With `href` or `onPress` when the whole row opens something.
 * @avoid A label paired with text. That is a LeadRow.
 * @avoid A Badge in every row. Add one only to the rows that need action.
 * @a11y With `href` or `onPress`, the name is the link or button and its target covers the whole row.
 * @a11y Controls in `leading` and `trailing` stay separately focusable.
 * @example
 * <Row
 *   name="vol-0a31f2"
 *   detail="EBS volume in eu-west-1"
 *   meta="$412 a month"
 *   trailing={<Badge tone="critical">Public</Badge>}
 *   onPress={() => open('vol-0a31f2')}
 * />
 * @mistake
 * // The name is not the first thing to read, and the chip is decoration.
 * <Row name="EBS volume" detail="vol-0a31f2" trailing={<Badge>eu-west-1</Badge>} />
 */
export interface RowProps {
  /** The first thing to read. */
  name: ReactNode;
  /** Body text under the name. */
  detail?: ReactNode;
  /** Caption under the detail: a source, time or cost. */
  meta?: ReactNode;
  /** A control or Avatar before the text, such as a Checkbox. */
  leading?: ReactNode;
  /** A Badge or small action after the text. */
  trailing?: ReactNode;
  /** Makes the row a link. */
  href?: string;
  /** Makes the row a button. */
  onPress?: () => void;
  className?: string;
}

export function Row({ name, detail, meta, leading, trailing, href, onPress, className }: RowProps) {
  const title = href ? (
    <a className="lgd-row__link" href={href}>
      {name}
    </a>
  ) : onPress ? (
    <button type="button" className="lgd-row__link" onClick={onPress}>
      {name}
    </button>
  ) : (
    name
  );
  return (
    <li className={cx('lgd-row', className)}>
      {leading ? <div className="lgd-row__side">{leading}</div> : null}
      <div className="lgd-row__text">
        <div className="lgd-row__name">{title}</div>
        {detail ? <div className="lgd-row__detail">{detail}</div> : null}
        {meta ? <div className="lgd-row__meta lgd-tabular">{meta}</div> : null}
      </div>
      {trailing ? <div className="lgd-row__side">{trailing}</div> : null}
    </li>
  );
}

/**
 * @purpose A list of label-and-text pairs that share the 88px lead column.
 * @category Display
 * @use Around LeadRows, usually inside a flush Card.
 * @avoid Rows of free-form content. Use a RowList.
 * @a11y Renders a description list (`dl`).
 * @example
 * <LeadList>
 *   <LeadRow lead="CloudTrail">Created by d.okafor on 3 March</LeadRow>
 *   <LeadRow lead="Tags">cost-centre: payments</LeadRow>
 * </LeadList>
 * @mistake
 * // A hand-rolled grid with its own column width: text no longer lines up with other lists.
 * <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr' }}>...</div>
 */
export interface LeadListProps {
  children: ReactNode;
  className?: string;
}

export function LeadList({ children, className }: LeadListProps) {
  return <dl className={cx('lgd-lead-list', className)}>{children}</dl>;
}

/**
 * @purpose A short label in the lead column, then text. Text starts 120px from the card edge in every such list.
 * @category Display
 * @use Evidence with its source, properties of a thing, a record of who did what.
 * @avoid Labels longer than two short words. They wrap in an 88px column.
 * @avoid Use outside a LeadList.
 * @a11y The label is a `dt` and the text a `dd`, so they are announced as a pair.
 * @example
 * <LeadRow lead="Git blame">Terraform module last edited by Dana Okafor</LeadRow>
 * @mistake
 * // The label is a sentence; it belongs in the text.
 * <LeadRow lead="Who created this resource">d.okafor</LeadRow>
 */
export interface LeadRowProps {
  /** The short label: a source, a field name, a time. */
  lead: ReactNode;
  /** The text that goes with it. */
  children: ReactNode;
  className?: string;
}

export function LeadRow({ lead, children, className }: LeadRowProps) {
  return (
    <div className={cx('lgd-lead-row', className)}>
      <dt className="lgd-lead-row__lead">{lead}</dt>
      <dd className="lgd-lead-row__text">{children}</dd>
    </div>
  );
}
