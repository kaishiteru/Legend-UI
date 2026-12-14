import { CircleNotch } from '@phosphor-icons/react';
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
} from 'react';
import { cx } from './cx';

/**
 * @purpose Starts an action. Orange marks the one thing the view most wants you to press.
 * @category Actions
 * @use The main action of a view (`primary`, once per view).
 * @use Any other action (`secondary`), or a low-weight one such as Cancel or Clear (`quiet`).
 * @use An action that removes or breaks something (`destructive`), always with a ConfirmSheet or an Undo.
 * @avoid Navigation between pages. Use a link.
 * @avoid A second `primary` in the same view. Pick the one that matters.
 * @avoid A `destructive` button that acts at once with no ConfirmSheet and no Undo.
 * @a11y Renders a native button, 44px tall, with a visible focus ring.
 * @a11y `size="sm"` is 32px tall for dense toolbars; its touch target still reaches 44px. `size="lg"` is 52px.
 * @a11y An icon-only button needs an `aria-label`.
 * @a11y Defaults to `type="button"` so it never submits a form by accident.
 * @a11y Every kind has a hover and a pressed state, and keyboard focus shows a ring; the primary button also glows.
 * @a11y Secondary is a neutral fill and destructive a red one; quiet is text only. No kind is underlined under the pointer.
 * @a11y While loading it shows a spinner, ignores clicks and is announced as busy ("Loading"), but stays focusable so focus is not lost.
 * @use Return a promise from `onClick` and the button shows its loading state until the promise settles.
 * @example
 * <Button kind="primary" onClick={() => api.confirmOwner(id)}>Confirm owner</Button>
 * @mistake
 * // Two primaries compete, and the destructive one has no safety net.
 * <Button kind="primary">Save</Button>
 * <Button kind="primary">Notify</Button>
 * <Button kind="destructive" onClick={deleteNow}>Delete</Button>
 */
export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  /**
   * Visual weight and meaning.
   * @default "secondary"
   */
  kind?: 'primary' | 'secondary' | 'quiet' | 'destructive';
  /**
   * `lg` is 52px, for the one action of a hero or an empty state; `md` is 44px; `sm` is the compact button, for
   * toolbars and table rows.
   * @default "md"
   */
  size?: 'lg' | 'md' | 'sm';
  /**
   * Shows a spinner and ignores clicks. Set it yourself, or return a promise from `onClick`.
   * @default false
   */
  loading?: boolean;
  /**
   * What a screen reader hears while loading.
   * @default "Loading"
   */
  loadingLabel?: string;
  /** Called on click. Return a promise to show the loading state until it settles. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
}

/** The size of buttons that do not set their own. A compact container, such as SelectionBar, sets it to `sm`. */
export const ButtonSizeContext = createContext<'lg' | 'md' | 'sm'>('md');

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { kind = 'secondary', size: ownSize, type = 'button', loading = false, loadingLabel = 'Loading', onClick, className, children, ...rest },
  ref,
) {
  const inherited = useContext(ButtonSizeContext);
  const size = ownSize ?? inherited;
  const [pending, setPending] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const busy = loading || pending;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    // Busy buttons stay focusable, so they also have to refuse the click themselves.
    if (busy) {
      event.preventDefault();
      return;
    }
    const result = onClick?.(event);
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      setPending(true);
      (result as Promise<unknown>).finally(() => {
        if (mounted.current) setPending(false);
      });
    }
  }

  return (
    <button
      ref={ref}
      type={type}
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      data-loading={busy ? '' : undefined}
      className={cx('lgd-button', `lgd-button--${kind}`, size !== 'md' && `lgd-button--${size}`, className)}
      onClick={handleClick}
      {...rest}
    >
      {busy ? (
        <span className="lgd-button__spinner" aria-hidden="true">
          <CircleNotch weight="bold" />
        </span>
      ) : null}
      <span className="lgd-button__label">{children}</span>
      {/* The space sits between the spans, where it survives, so the name reads "Save Loading". */}
      {busy ? (
        <>
          {' '}
          <span className="lgd-visually-hidden">{loadingLabel}</span>
        </>
      ) : null}
    </button>
  );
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
 * @a11y `secondary` and `quiet` are text with no fill and no side padding, so a link never looks like a Button that acts in place. `primary` keeps its fill for the main next step.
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
   * `lg` is 52px, `md` 44px, `sm` the compact size.
   * @default "md"
   */
  size?: 'lg' | 'md' | 'sm';
}

export const LinkButton = forwardRef<HTMLAnchorElement, LinkButtonProps>(function LinkButton(
  { kind = 'secondary', size: ownSize, className, ...rest },
  ref,
) {
  const inherited = useContext(ButtonSizeContext);
  const size = ownSize ?? inherited;
  return (
    <a
      ref={ref}
      className={cx('lgd-button', `lgd-button--${kind}`, kind !== 'primary' && 'lgd-button--link', size !== 'md' && `lgd-button--${size}`, className)}
      {...rest}
    />
  );
});
