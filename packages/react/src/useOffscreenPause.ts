import { useEffect, type RefObject } from 'react';

/**
 * Sets `data-paused` on the element while it is off screen or the tab is hidden, so a backdrop's CSS animation can
 * stop when nobody can see it.
 */
export function useOffscreenPause(ref: RefObject<Element | null>) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let onScreen = true;
    const update = () => node.toggleAttribute('data-paused', !onScreen || document.hidden);
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            update();
          });
    observer?.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref]);
}
