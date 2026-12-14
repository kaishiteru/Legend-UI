import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * @purpose The opening banner of a landing or marketing page: a large display title in capitals, a lede and actions.
 * @category Layout
 * @use Once, at the top of a landing page, a product home or an empty first-run screen.
 * @use Put one `primary` Button or LinkButton in `actions`, and at most one other.
 * @use Pass a DitherBackdrop or PathBackdrop as `backdrop` for a quiet moving texture behind the title, or a GlowBackdrop for a still glow.
 * @avoid Working screens of an app. Use PageHead, which keeps the page calm and dense.
 * @avoid Long titles. Six words or fewer; the display face is set in capitals, which read slowly.
 * @avoid A Hero and a PageHead on the same screen. Each renders the page's only `h1`.
 * @a11y The title is the page's `h1`. Capitals are applied in CSS, so screen readers hear the words, not letters.
 * @a11y The title is 40px on phones and 64px from tablet width up, and wraps rather than shrinking.
 * @a11y Uses the same display face as PageHead. Load Saira Semi Condensed in the app; without it the title falls back to Manrope.
 * @example
 * <Hero
 *   eyebrow="Terra One"
 *   title="Every resource gets an owner"
 *   lede="Find who owns each unmanaged cloud resource, with the evidence to prove it."
 *   actions={<LinkButton href="/start" kind="primary">Start a scan</LinkButton>}
 * />
 * @mistake
 * // Capitals typed into the text: screen readers may spell it out, and it can't be restyled.
 * <Hero title="EVERY RESOURCE GETS AN OWNER" />
 */
export interface HeroProps {
  /** A short caption above the title: the product or area. */
  eyebrow?: ReactNode;
  /** Six words or fewer, in sentence case. Shown in capitals. */
  title: ReactNode;
  /** One or two sentences on what this is and who it is for. */
  lede?: ReactNode;
  /** One primary action, and at most one other. */
  actions?: ReactNode;
  /** Decoration drawn behind the banner, such as a DitherBackdrop. Hidden from screen readers. */
  backdrop?: ReactNode;
  className?: string;
}

export function Hero({ eyebrow, title, lede, actions, backdrop, className }: HeroProps) {
  return (
    <header className={cx('lgd-hero', backdrop ? 'lgd-hero--backdrop' : null, className)}>
      {backdrop ? (
        <div className="lgd-hero__backdrop" aria-hidden="true">
          {backdrop}
        </div>
      ) : null}
      {eyebrow ? <p className="lgd-hero__eyebrow">{eyebrow}</p> : null}
      <h1 className="lgd-hero__title">{title}</h1>
      {lede ? <p className="lgd-hero__lede">{lede}</p> : null}
      {actions ? <div className="lgd-hero__actions lgd-actions">{actions}</div> : null}
    </header>
  );
}
