import { Warning, WarningOctagon, X } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose A list of Notifications that the person opens: a bell menu, an inbox, an activity panel.
 * @category Display
 * @use Inside a flush Card, or as the content of a Sheet opened from a bell button.
 * @use Newest first. Say so in plain text when the list is empty: "Nothing new."
 * @avoid Showing notifications on their own, on top of the page. Use a Toast for Undo and a Note for problems.
 * @a11y A list with an accessible name, so a screen reader says how many notifications there are.
 * @example
 * <NotificationList label="Notifications">
 *   <Notification title="Dana Okafor confirmed vol-0a31f2" time="2 min ago" unread />
 * </NotificationList>
 * @mistake
 * // Notifications loose in the page: no list semantics and no dividers.
 * <div>
 *   <Notification title="Owner confirmed" />
 * </div>
 */
export interface NotificationListProps {
  /** Names the list: "Notifications". */
  label: string;
  /** Notifications, newest first. */
  children: ReactNode;
  className?: string;
}

export function NotificationList({ label, children, className }: NotificationListProps) {
  return (
    <ul role="list" aria-label={label} className={cx('lgd-notification-list', className)}>
      {children}
    </ul>
  );
}

/**
 * @purpose Something that happened while the person was away, waiting in a list until they read it.
 * @category Display
 * @use Events other people or systems caused: an owner answered, a scan finished, a check failed.
 * @use `tone` only when the notification needs action; a plain update stays neutral.
 * @use One small `action` at most, such as "Open" or "Try again".
 * @avoid Feedback on what the person just did. Use a Toast.
 * @avoid A problem on the page in front of them. Use a Note.
 * @avoid More than one action. The notification is a pointer, not a form.
 * @a11y A list item. Unread items say "Unread" to screen readers and show a dot and bold title on screen.
 * @a11y Tone shows by icon shape (triangle, octagon) as well as colour.
 * @a11y The dismiss button is named after the notification and has a 44px target.
 * @example
 * <Notification
 *   tone="critical"
 *   title="3 owners were not notified"
 *   time="09:14"
 *   unread
 *   action={<Button size="sm">Try again</Button>}
 *   onDismiss={() => dismiss('n-12')}
 * />
 * @mistake
 * // Every notification coloured, so none stands out.
 * <Notification tone="caution" title="Scan finished" />
 */
export interface NotificationProps {
  /** What happened, in plain words. */
  title: string;
  /** One or two sentences of detail. */
  children?: ReactNode;
  /** When it happened, as people say it: "2 min ago", "Yesterday". */
  time?: string;
  /**
   * `caution` or `critical` only when it needs action.
   * @default "neutral"
   */
  tone?: 'neutral' | 'caution' | 'critical';
  /**
   * Not read yet.
   * @default false
   */
  unread?: boolean;
  /** One small Button or LinkButton. */
  action?: ReactNode;
  /** Shows a dismiss button and is called when it is pressed. */
  onDismiss?: () => void;
  className?: string;
}

export function Notification({ title, children, time, tone = 'neutral', unread = false, action, onDismiss, className }: NotificationProps) {
  const Icon = tone === 'critical' ? WarningOctagon : tone === 'caution' ? Warning : null;
  return (
    <li className={cx('lgd-notification', `lgd-notification--${tone}`, unread && 'lgd-notification--unread', className)}>
      <span className="lgd-notification__mark" aria-hidden="true">
        {Icon ? <Icon weight="fill" /> : null}
      </span>
      <div className="lgd-notification__text">
        <p className="lgd-notification__title">
          {unread ? <span className="lgd-visually-hidden">Unread: </span> : null}
          {title}
        </p>
        {children ? <div className="lgd-notification__body">{children}</div> : null}
        {time ? <p className="lgd-notification__time lgd-tabular">{time}</p> : null}
        {action ? <div className="lgd-notification__action">{action}</div> : null}
      </div>
      {onDismiss ? (
        <button type="button" className="lgd-notification__dismiss" aria-label={`Dismiss: ${title}`} onClick={onDismiss}>
          <X aria-hidden="true" />
        </button>
      ) : null}
    </li>
  );
}
