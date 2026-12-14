import { cx } from './cx';

/** "Dana Okafor" becomes "DO"; a single word gives one letter. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/**
 * @purpose A person or team shown as initials in an outlined circle.
 * @category Display
 * @use Beside a name in a row, so people are easy to tell from resources.
 * @avoid Standing in for the name. Always show the name too.
 * @avoid Colour-coding people. Avatars are neutral.
 * @a11y Hidden from screen readers by default, because the name beside it says the same thing.
 * @a11y Set `standalone` when no name is shown next to it; it then reads as an image named after the person.
 * @a11y Strong text on the surface with a strong outline, so it holds 4.5:1 in dark and light.
 * @example
 * <Row leading={<Avatar name="Dana Okafor" />} name="Dana Okafor" detail="Payments" />
 * @mistake
 * // An avatar alone: initials don't say who this is.
 * <Avatar name="Dana Okafor" />
 */
export interface AvatarProps {
  /** The person's or team's full name. Initials are taken from it. */
  name: string;
  /**
   * `lg` is 48px, for the person a page is about; `md` is 32px; `sm` is 24px, for dense rows.
   * @default "md"
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Set when no name is shown beside the avatar, so it is announced.
   * @default false
   */
  standalone?: boolean;
  className?: string;
}

export function Avatar({ name, size = 'md', standalone = false, className }: AvatarProps) {
  return (
    <span
      className={cx('lgd-avatar', `lgd-avatar--${size}`, className)}
      role={standalone ? 'img' : undefined}
      aria-label={standalone ? name : undefined}
      aria-hidden={standalone ? undefined : true}
    >
      {initials(name)}
    </span>
  );
}
