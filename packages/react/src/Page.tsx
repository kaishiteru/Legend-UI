import { useId, type ReactNode } from 'react';
import { AiLabel } from './AiLabel';
import { cx } from './cx';

/**
 * @purpose The page column: a 16px gutter, one left edge, and sections 32px apart.
 * @category Layout
 * @use Once per screen, around a PageHead and its Sections.
 * @avoid Extra wrappers with their own padding. They break the single left edge.
 * @a11y Renders the `main` landmark. Pass `as="div"` when the app already has one.
 * @example
 * <Page>
 *   <PageHead eyebrow="Terra One" title="Unowned resources" />
 *   <Section heading="Needs an owner">...</Section>
 * </Page>
 * @mistake
 * // A margin on a child doubles the 32px gap the Page already sets.
 * <Page>
 *   <Section heading="Needs an owner" className="mt-8">...</Section>
 * </Page>
 */
export interface PageProps {
  /**
   * The element to render.
   * @default "main"
   */
  as?: 'main' | 'div';
  children: ReactNode;
  className?: string;
}

export function Page({ as: Tag = 'main', children, className }: PageProps) {
  return <Tag className={cx('lgd-page', className)}>{children}</Tag>;
}

/**
 * @purpose The top of a screen: eyebrow, the one title, and a lede.
 * @category Layout
 * @use Once per screen, first inside a Page.
 * @avoid A second title on the same screen. Use Section headings below it.
 * @avoid Buttons in the head. Actions live with the content they act on.
 * @a11y The title is the page's only `h1`, in the display face (Saira Semi Condensed) at 28px.
 * @a11y Load Saira Semi Condensed in the app; without it the title falls back to Manrope.
 * @example
 * <PageHead eyebrow="Terra One" title="Unowned resources" lede="4 resources have no owner." />
 * @mistake
 * // The eyebrow is doing the title's job, and the title is a sentence.
 * <PageHead eyebrow="Unowned resources" title="Here you can find resources with no owner" />
 */
export interface PageHeadProps {
  /** A short caption above the title: the product or area. */
  eyebrow?: ReactNode;
  /** The screen's title. One per screen. */
  title: ReactNode;
  /** One or two sentences on what this screen is for or what state it is in. */
  lede?: ReactNode;
  className?: string;
}

export function PageHead({ eyebrow, title, lede, className }: PageHeadProps) {
  return (
    <header className={cx('lgd-page-head', className)}>
      {eyebrow ? <p className="lgd-page-head__eyebrow">{eyebrow}</p> : null}
      <h1 className="lgd-page-head__title">{title}</h1>
      {lede ? <p className="lgd-page-head__lede">{lede}</p> : null}
    </header>
  );
}

/**
 * @purpose A headed group of items, 12px apart, labelled by its heading.
 * @category Layout
 * @use Each distinct part of a screen, under the PageHead.
 * @use With `ai` when the section's content was written by AI: it adds the AiLabel for you.
 * @avoid A section with no heading. If it needs no name, it is part of the section above.
 * @a11y Renders a `section` labelled by its heading, so it shows up as a region.
 * @a11y `ai` sets `data-ai` and renders an AiLabel beside the heading.
 * @example
 * <Section heading="Suggested owner" ai>
 *   <Card>...</Card>
 * </Section>
 * @mistake
 * // AI-written content in a plain section: nothing tells the reader it is a guess.
 * <Section heading="Owner">
 *   <p>{aiGuess.name}</p>
 * </Section>
 */
export interface SectionProps {
  /** The section's name. */
  heading: ReactNode;
  /**
   * Heading level. Use 3 inside a Sheet or inside another Section.
   * @default 2
   */
  level?: 2 | 3;
  /**
   * Marks the content as AI-written and shows the AiLabel.
   * @default false
   */
  ai?: boolean;
  children: ReactNode;
  className?: string;
}

export function Section({ heading, level = 2, ai = false, children, className }: SectionProps) {
  const id = useId();
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <section className={cx('lgd-section', className)} aria-labelledby={id} data-ai={ai ? '' : undefined}>
      <div className="lgd-section__head">
        <Heading id={id} className="lgd-section__heading">
          {heading}
        </Heading>
        {ai ? <AiLabel /> : null}
      </div>
      {children}
    </section>
  );
}
