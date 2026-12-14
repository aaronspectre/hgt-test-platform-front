import type { FC } from 'react';
import { useSlideshow } from '../hooks/usePhotoSlideshow';
import { PhotoSlides } from './ui/PhotoSlides';

/**
 * The page background: the training-ground photos, one after another, faded under the page colour
 * so text and panels stay readable. It is the only photo layer of a page and it stays put while
 * the page scrolls over it; `Page hero` sets its title straight on it. As tall as the window with
 * a phone's address bar hidden (lvh), so the photo does not shift when the bar slides away.
 */
export const PageBackdrop: FC<{ besideSidebar?: boolean; slideshow?: boolean }> = ({ besideSidebar = false, slideshow = true }) => {
  useSlideshow(slideshow);
  return (
    <div aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden ${besideSidebar ? 'lg:left-sidebar' : ''}`}>
      <PhotoSlides />
      <div className="absolute inset-0 bg-bg/[0.88] dark:bg-bg/[0.9]" />
    </div>
  );
};
