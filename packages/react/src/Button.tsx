import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cx } from './cx';

/**
 * @purpose Starts an action. Purple marks the one thing the view most wants you to press.
 * @use The main action of a view (`primary`, once per view).
 * @use Any other action (`secondary`), or a low-weight one such as Cancel or Clear (`quiet`).
 * @use An action that removes or breaks something (`destructive`), always with a ConfirmSheet or an Undo.
 * @avoid Navigation between pages. Use a link.
 * @avoid A second `primary` in the same view. Pick the one that matters.
 * @avoid A `destructive` button that acts at once with no ConfirmSheet and no Undo.
 * @a11y Renders a native button, 44px tall, with a visible focus ring.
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
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { kind = 'secondary', type = 'button', className, ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={cx('lg-button', `lg-button--${kind}`, className)} {...rest} />;
});
