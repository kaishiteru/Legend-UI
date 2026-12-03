import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose Shows a key on the keyboard, as a small outlined cap.
 * @category Display
 * @use A shortcut beside the thing it does: "Tab" next to a suggestion, "Ctrl" and "K" next to search.
 * @use One Kbd per key. Join keys that are pressed together with a plus written between them.
 * @avoid The only way to do something. Every shortcut also has a button or a menu item.
 * @avoid Text a person types, such as a command. Use a `code` element or a CodeBlock.
 * @a11y A native `kbd` element, so it is read as a key. Write the key's name out: "Ctrl", "Enter", "Tab", not a symbol alone.
 * @example
 * <p>Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search.</p>
 * @mistake
 * // A symbol nobody can read aloud, and no other way to run the command.
 * <Kbd>⌘</Kbd>
 */
export interface KbdProps {
  /** The key's name, as printed on the key: "Tab", "Ctrl", "K". */
  children: ReactNode;
  className?: string;
}

export function Kbd({ children, className }: KbdProps) {
  return <kbd className={cx('lgd-kbd', className)}>{children}</kbd>;
}
