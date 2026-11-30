import { List } from '@phosphor-icons/react';
import { useState, type ReactNode } from 'react';
import { Button } from './Button';
import { Sheet } from './Sheet';
import { SideNav } from './SideNav';
import { cx } from './cx';

/**
 * @purpose The bar across the top of an app: brand, a few main links and one or two actions.
 * @category Navigation
 * @use Products with up to six top-level destinations and no need for groups.
 * @use On phones it collapses to the brand and a Menu button that opens the links in a Sheet.
 * @avoid More than six links, or links that fall into groups. Use SideNav.
 * @avoid A primary Button in `actions`. The page below owns the one primary action.
 * @avoid Search, filters or page titles in the bar. They belong to the page.
 * @a11y A `header` holding a `nav` landmark with an accessible name. The current page has `aria-current="page"`.
 * @a11y The current link is shown by a bar and weight as well as colour.
 * @a11y On phones the Menu button opens a modal Sheet; focus moves into it and returns on close.
 * @example
 * <TopNav
 *   brand="Terra One"
 *   current="/resources"
 *   links={[
 *     { label: 'Resources', href: '/resources' },
 *     { label: 'Owners', href: '/owners' },
 *   ]}
 *   actions={<LinkButton href="/settings" size="sm">Settings</LinkButton>}
 * />
 * @mistake
 * // Nine links: on a laptop they scroll sideways, and the groups are lost. Use SideNav.
 * <TopNav brand="Terra One" links={nineLinks} />
 */
export interface TopNavProps {
  /** The product name or logo. Links to `brandHref`. */
  brand: ReactNode;
  /**
   * Where the brand links to.
   * @default "/"
   */
  brandHref?: string;
  /** Up to six main destinations. */
  links: ReadonlyArray<{ label: string; href: string }>;
  /** The `href` of the page the person is on. */
  current?: string;
  /** One or two secondary actions on the right, such as Settings or a profile link. */
  actions?: ReactNode;
  /**
   * Accessible name of the navigation landmark.
   * @default "Main"
   */
  label?: string;
  /**
   * Text of the phone menu button and the title of its Sheet.
   * @default "Menu"
   */
  menuLabel?: string;
  className?: string;
}

export function TopNav({
  brand,
  brandHref = '/',
  links,
  current,
  actions,
  label = 'Main',
  menuLabel = 'Menu',
  className,
}: TopNavProps) {
  const [open, setOpen] = useState(false);
  return (
    <header className={cx('lgd-top-nav', className)}>
      <a href={brandHref} className="lgd-top-nav__brand">
        {brand}
      </a>
      <nav aria-label={label} className="lgd-top-nav__nav">
        <ul role="list" className="lgd-top-nav__links">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                aria-current={link.href === current ? 'page' : undefined}
                className="lgd-top-nav__link"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {actions ? <div className="lgd-top-nav__actions">{actions}</div> : null}
      <Button className="lgd-top-nav__menu" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <List aria-hidden="true" />
        {menuLabel}
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title={menuLabel} footer={actions}>
        <SideNav label={label} sections={[{ items: links }]} current={current} onNavigate={() => setOpen(false)} />
      </Sheet>
    </header>
  );
}
