import { Warning, WarningOctagon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose An inline warning or error with a plain-words title.
 * @category Display
 * @use Something went wrong, or will, and the person should know before they go on.
 * @use Say what happened in the title, then what worked, what did not and what to do next.
 * @avoid Success or general information. Calm is the default; say it in plain text.
 * @avoid Codes or blame in the title. "3 owners were not notified", not "Error 502".
 * @avoid Feedback after a reversible action. Use a Toast.
 * @a11y `role="note"` by default. Pass `role="alert"` when it appears in response to an action.
 * @a11y The tone is carried by a different icon shape as well as by colour.
 * @example
 * <Note tone="critical" title="3 of 12 owners were not notified" role="alert">
 *   Slack did not answer. The other 9 messages were sent. Try again in a minute.
 * </Note>
 * @mistake
 * // A code for a title and no next step.
 * <Note tone="critical" title="Error 502">Request failed.</Note>
 */
export interface NoteProps {
  /**
   * `caution` needs a look; `critical` has failed or will break something.
   * @default "caution"
   */
  tone?: 'caution' | 'critical';
  /** What happened, in plain words. */
  title: string;
  /**
   * Use `alert` when the note appears because of something the person just did.
   * @default "note"
   */
  role?: 'note' | 'alert' | 'status';
  /** What worked, what did not, and what to do next. May include a Button. */
  children?: ReactNode;
  className?: string;
}

export function Note({ tone = 'caution', title, role = 'note', children, className }: NoteProps) {
  const Icon = tone === 'critical' ? WarningOctagon : Warning;
  return (
    <div role={role} className={cx('lgd-note', `lgd-note--${tone}`, className)}>
      <Icon aria-hidden="true" weight="fill" className="lgd-note__icon" />
      <div className="lgd-note__text">
        <p className="lgd-note__title">{title}</p>
        {children ? <div className="lgd-note__body">{children}</div> : null}
      </div>
    </div>
  );
}
