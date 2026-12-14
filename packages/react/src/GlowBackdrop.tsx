import { cx } from './cx';

/**
 * @purpose A soft glow that rises from the foot of a hero banner, in the theme's backdrop colour. It does not move.
 * @category Layout
 * @use Behind a Hero, through its `backdrop` prop, when a screen wants warmth without motion. It suits the consumer theme, where the glow is a faint purple.
 * @use Elsewhere, as the first child of an element with `position: relative` and `isolation: isolate`.
 * @avoid Techie and enterprise screens that need a visible backdrop. There the glow is the page colour, so nothing shows; use a DitherBackdrop or PathBackdrop.
 * @avoid More than one backdrop on a screen.
 * @avoid Tinting it yourself. Its colour is the `backdrop-glow` token, which each theme sets.
 * @a11y Decorative: hidden from screen readers and ignores the pointer.
 * @a11y Still, so it needs nothing for reduced motion. Text keeps 4.5:1 over the glow in every theme and mode.
 * @example
 * <Hero title="Every resource gets an owner" backdrop={<GlowBackdrop />} />
 * @mistake
 * // A glow behind a working list: the colour competes with every row.
 * <Card>
 *   <GlowBackdrop />
 *   <RowList label="Unowned resources">...</RowList>
 * </Card>
 */
export interface GlowBackdropProps {
  className?: string;
}

export function GlowBackdrop({ className }: GlowBackdropProps) {
  return <div className={cx('lgd-glow-backdrop', className)} aria-hidden="true" />;
}
