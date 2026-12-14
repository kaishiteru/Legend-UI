import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose A short status chip that says something needs doing.
 * @category Display
 * @use A row or card that needs the person to act: critical, needs a look, or waiting on them.
 * @use A goal that has just been reached (`success`).
 * @avoid Decoration, categories or counts. If nothing needs doing, write plain text.
 * @avoid Every row in a list. A list where everything has a chip is a list where nothing stands out.
 * @avoid Any hue outside the four tones.
 * @a11y The text carries the meaning; colour only repeats it.
 * @a11y Not interactive. Put the action in a Button or a Row.
 * @example
 * <Badge tone="critical">Public</Badge>
 * @mistake
 * // Decorative chips on things that need no action.
 * <Badge tone="neutral">EBS volume</Badge>
 * <Badge tone="success">Active</Badge>
 */
export interface BadgeProps {
  /**
   * What the chip means. Red is critical or failed, yellow is caution, green is a goal reached.
   * @default "neutral"
   */
  tone?: 'critical' | 'caution' | 'success' | 'neutral';
  /**
   * `sm` for dense rows and table cells, `md` beside a name, `lg` beside a page or card heading.
   * @default "md"
   */
  size?: 'sm' | 'md' | 'lg';
  /** One or two words. */
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = 'neutral', size = 'md', children, className }: BadgeProps) {
  return <span className={cx('lgd-badge', `lgd-badge--${tone}`, size !== 'md' && `lgd-badge--${size}`, className)}>{children}</span>;
}
