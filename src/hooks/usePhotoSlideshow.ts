import { useEffect, useSyncExternalStore } from 'react';
import { useReducedMotion } from 'motion/react';
import { photoAt, photoIndexAt, runSlideshow, slideStep, subscribeSlides } from '../photos';

/** The photo on show now; `step` counts the changes since the site opened, `index` is its place in `allPhotos` */
export function useSlidePhoto() {
  const step = useSyncExternalStore(subscribeSlides, slideStep);
  return { step, index: photoIndexAt(step), photo: photoAt(step) };
}

/** Keeps the photos moving on while the calling page is open; not for people who asked for less motion */
export function useSlideshow(on = true) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!on || reduce) return undefined;
    return runSlideshow();
  }, [on, reduce]);
}
