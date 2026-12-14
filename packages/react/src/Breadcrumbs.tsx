import { Fragment } from 'react';
import { cx } from './cx';
import { Menu } from './Menu';

/** More than this many items, and the middle ones fold into a menu. */
const MOST_SHOWN = 4;

/**
 * @purpose Shows where a page sits in the hierarchy, with links back up.
 * @category Navigation
 * @use Pages three or more levels deep, above the PageHead.
 * @avoid Flat sites, or as the only navigation.
 * @avoid Showing the steps a person took. It shows the hierarchy, not history.
 * @avoid Making the current page a link.
 * @a11y A `nav` landmark named "Breadcrumb", holding an ordered list.
 * @a11y The last item is the current page: plain text with `aria-current="page"`.
 * @a11y Separators are drawn in CSS and are not read out. Wraps at 320px rather than truncating.
 * @use More than four levels fold: the first, a "…" menu holding the levels between, then the last two.
 * @a11y The "…" button is named by how many levels it holds, such as "Show 3 more levels", and opens a Menu. Picking a level goes to its page.
 * @example
 * <Breadcrumbs
 *   items={[
 *     { label: 'Resources', href: '/resources' },
 *     { label: 'eu-west-1', href: '/resources/eu-west-1' },
 *     { label: 'vol-0a31f2' },
 *   ]}
 * />
 * @mistake
 * // The current page is missing, so the trail ends one level too high.
 * <Breadcrumbs items={[{ label: 'Resources', href: '/resources' }]} />
 */
export interface BreadcrumbsProps {
  /** The trail, from the top level down. The last item is the current page. */
  items: ReadonlyArray<{ label: string; href?: string }>;
  /**
   * Accessible name of the landmark.
   * @default "Breadcrumb"
   */
  label?: string;
  /**
   * Goes to a level picked from the "…" menu. Pass your router's navigate here.
   * @default Loads the level's `href` in the browser.
   */
  onNavigate?: (href: string) => void;
  className?: string;
}

export function Breadcrumbs({ items, label = 'Breadcrumb', onNavigate, className }: BreadcrumbsProps) {
  const fold = items.length > MOST_SHOWN;
  // Folded: the first item, the menu, then the last two. The menu holds everything between.
  const hidden = fold ? items.slice(1, -2) : [];
  const shown = fold ? [items[0], ...items.slice(-2)] : items;
  const go = (href: string) => (onNavigate ? onNavigate(href) : window.location.assign(href));

  const crumb = (item: (typeof items)[number], current: boolean) =>
    item.href && !current ? (
      <a href={item.href} className="lgd-breadcrumbs__link">
        {item.label}
      </a>
    ) : (
      <span aria-current={current ? 'page' : undefined} className="lgd-breadcrumbs__current">
        {item.label}
      </span>
    );

  return (
    <nav aria-label={label} className={cx('lgd-breadcrumbs', className)}>
      <ol role="list" className="lgd-breadcrumbs__list">
        {shown.map((item, index) => {
          const current = index === shown.length - 1;
          return (
            <Fragment key={`${item.label}-${index}`}>
              <li className="lgd-breadcrumbs__item">{crumb(item, current)}</li>
              {fold && index === 0 ? (
                <li className="lgd-breadcrumbs__item">
                  <Menu
                    label={`Show ${hidden.length} more levels`}
                    kind="quiet"
                    caret={false}
                    items={hidden.map((level, at) => ({ id: String(at), label: level.label, disabled: !level.href }))}
                    onPick={(id) => {
                      const href = hidden[Number(id)].href;
                      if (href) go(href);
                    }}
                  >
                    <span className="lgd-visually-hidden">Show {hidden.length} more levels</span>
                    <span aria-hidden="true">{'\u2026'}</span>
                  </Menu>
                </li>
              ) : null}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
