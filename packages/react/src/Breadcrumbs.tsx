import { cx } from './cx';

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
  className?: string;
}

export function Breadcrumbs({ items, label = 'Breadcrumb', className }: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className={cx('lgd-breadcrumbs', className)}>
      <ol role="list" className="lgd-breadcrumbs__list">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="lgd-breadcrumbs__item">
              {item.href && !current ? (
                <a href={item.href} className="lgd-breadcrumbs__link">
                  {item.label}
                </a>
              ) : (
                <span aria-current={current ? 'page' : undefined} className="lgd-breadcrumbs__current">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
