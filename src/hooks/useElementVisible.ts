import { useEffect, useState, type RefObject } from 'react';

/**
 * Lightweight IntersectionObserver visibility hook used to pause offscreen
 * requestAnimationFrame / interval loops so hidden simulations do not burn
 * CPU or allocate garbage while the reader is viewing another section.
 */
export function useElementVisible(
  ref: RefObject<Element | null>,
  rootMargin = '120px 0px',
): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setVisible(entry.isIntersecting);
        }
      },
      { rootMargin, threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return visible;
}
