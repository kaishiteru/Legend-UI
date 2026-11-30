import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react';
import { cx } from './cx';

/**
 * @purpose Starts an action. Purple marks the one thing the view most wants you to press.
 * @category Actions
 * @use The main action of a view (`primary`, once per view).
 * @use Any other action (`secondary`), or a low-weight one such as Cancel or Clear (`quiet`).
 * @use An action that removes or breaks something (`destructive`), always with a ConfirmSheet or an Undo.
 * @avoid Navigation between pages. Use a link.
 * @avoid A second `primary` in the same view. Pick the one that matters.
 * @avoid A `destructive` button that acts at once with no ConfirmSheet and no Undo.
 * @a11y Renders a native button, 44px tall, with a visible focus ring.
 * @a11y `size="sm"` is 32px tall for dense toolbars; its touch target still reaches 44px.
 * @a11y An icon-only button needs an `aria-label`.
 * @a11y Defaults to `type="button"` so it never submits a form by accident.
 * @example
 * <Button kind="primary" onClick={confirmOwner}>Confirm owner</Button>
 * @mistake
 * // Two primaries compete, and the destructive one has no safety net.
 * <Button kind="primary">Save</Button>
 * <Button kind="primary">Notify</Button>
 * <Button kind="destructive" onClick={deleteNow}>Delete</Button>
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Visual weight and meaning.
   * @default "secondary"
   */
  kind?: 'primary' | 'secondary' | 'quiet' | 'destructive';
  /**
   * `sm` is the compact button, for toolbars and table rows.
   * @default "md"
   */
  size?: 'md' | 'sm';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { kind = 'secondary', size = 'md', type = 'button', className, ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={cx('lgd-button', `lgd-button--${kind}`, size === 'sm' && 'lgd-button--sm', className)} {...rest} />;
});

/**
 * @purpose A link that looks like a button, for navigation that deserves a button's weight.
 * @category Actions
 * @use Going somewhere: "Open in console", "View docs", "Download report".
 * @use The main next step of a page when that step is another page.
 * @avoid Doing something in place. If nothing navigates, use a Button.
 * @avoid Links inside a sentence. Use a plain link.
 * @avoid A destructive look. Links do not delete things.
 * @a11y Renders a real link, so it opens in a new tab, shows its address and is announced as a link.
 * @a11y Same 44px height and focus ring as Button.
 * @example
 * <LinkButton href="/resources/vol-0a31f2" kind="primary">Open resource</LinkButton>
 * @mistake
 * // A link with no address that runs an action: it should be a Button.
 * <LinkButton href="#" onClick={archive}>Archive</LinkButton>
 */
export interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Where the link goes. */
  href: string;
  /**
   * Visual weight.
   * @default "secondary"
   */
  kind?: 'primary' | 'secondary' | 'quiet';
  /**
   * `sm` is the compact size.
   * @default "md"
   */
  size?: 'md' | 'sm';
}

export const LinkButton = forwardRef<HTMLAnchorElement, LinkButtonProps>(function LinkButton(
  { kind = 'secondary', size = 'md', className, ...rest },
  ref,
) {
  return <a ref={ref} className={cx('lgd-button', `lgd-button--${kind}`, size === 'sm' && 'lgd-button--sm', className)} {...rest} />;
});
