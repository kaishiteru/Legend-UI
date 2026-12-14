import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Tells a list where its selected item is, as CSS variables on the list, so one mark can slide from
 * the old item to the new one. The list's CSS draws the mark and decides how it moves.
 *
 * The list gets `data-mark="moving"` when the selection changed and `data-mark="still"` when only the
 * layout did (a resize, a font loading), so the mark slides for the person's choice and nothing else.
 * Until an item has been measured there is no `data-mark`, and the item's own selected style shows.
 */
export function useSelectionMark(list: RefObject<HTMLElement | null>, selector: string, value: unknown) {
  const last = useRef('');
  const placed = useRef(false);

  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;

    const place = (moving: boolean) => {
      const item = element.querySelector<HTMLElement>(selector);
      if (!item || item.offsetWidth === 0) {
        element.removeAttribute('data-mark');
        placed.current = false;
        last.current = '';
        return;
      }
      // Measured from the list's padding edge, in part pixels, so the mark lies exactly on the item.
      const from = element.getBoundingClientRect();
      const to = item.getBoundingClientRect();
      const box = [
        to.left - from.left - element.clientLeft + element.scrollLeft,
        to.top - from.top - element.clientTop + element.scrollTop,
        to.width,
        to.height,
      ].map((n) => Math.round(n * 100) / 100);
      const key = box.join(' ');
      if (key === last.current) return;
      last.current = key;
      element.style.setProperty('--_mark-x', `${box[0]}px`);
      element.style.setProperty('--_mark-y', `${box[1]}px`);
      element.style.setProperty('--_mark-w', `${box[2]}px`);
      element.style.setProperty('--_mark-h', `${box[3]}px`);
      element.setAttribute('data-mark', moving && placed.current ? 'moving' : 'still');
      placed.current = true;
    };

    place(true);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => place(false));
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [list, selector, value]);
}
