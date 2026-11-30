import { useId } from 'react';
import { cx } from './cx';

interface NavSection {
  heading?: string;
  items: ReadonlyArray<{ label: string; href: string }>;
}

function Section({ section, current, onNavigate }: { section: NavSection; current?: string; onNavigate?: (href: string) => void }) {
  const id = useId();
  return (
    <div className="lgd-side-nav__section">
      {section.heading ? (
        <p id={id} className="lgd-side-nav__heading">
          {section.heading}
        </p>
      ) : null}
      <ul role="list" aria-labelledby={section.heading ? id : undefined} className="lgd-side-nav__list">
        {section.items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              aria-current={item.href === current ? 'page' : undefined}
              className="lgd-side-nav__link"
              onClick={() => onNavigate?.(item.href)}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * @purpose The main navigation of an app or a docs site: grouped links in a column on the left.
 * @category Navigation
 * @use Products with more than five destinations, or destinations that fall into groups.
 * @use On phones, put it in a Sheet opened from a Menu button; it fills whatever holds it.
 * @avoid Fewer than five destinations with no groups. Use Tabs.
 * @avoid Actions. Every item goes somewhere.
 * @avoid More than two levels. Split the product instead.
 * @a11y A `nav` landmark with an accessible name; each group is a list named by its heading.
 * @a11y The current page has `aria-current="page"`, and is shown by a bar and weight as well as colour.
 * @a11y Links are 44px tall on touch screens and 32px with a mouse.
 * @example
 * <SideNav
 *   label="Main"
 *   current="/resources"
 *   sections={[
 *     { items: [{ label: 'Overview', href: '/' }] },
 *     { heading: 'Inventory', items: [{ label: 'Resources', href: '/resources' }, { label: 'Owners', href: '/owners' }] },
 *   ]}
 * />
 * @mistake
 * // No `current`, so nothing shows the person where they are.
 * <SideNav label="Main" sections={sections} />
 */
export interface SideNavProps {
  /** Accessible name of the landmark: "Main", "Documentation". */
  label: string;
  /** Groups of links. A group may have a heading. */
  sections: ReadonlyArray<{ heading?: string; items: ReadonlyArray<{ label: string; href: string }> }>;
  /** The `href` of the page the person is on. */
  current?: string;
  /** Called with the `href` when a link is pressed, for example to close a Sheet. */
  onNavigate?: (href: string) => void;
  className?: string;
}

export function SideNav({ label, sections, current, onNavigate, className }: SideNavProps) {
  return (
    <nav aria-label={label} className={cx('lgd-side-nav', className)}>
      {sections.map((section, index) => (
        <Section key={section.heading ?? index} section={section} current={current} onNavigate={onNavigate} />
      ))}
    </nav>
  );
}
