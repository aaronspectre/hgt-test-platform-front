import type { FC } from 'react';
import { PhotoSlides } from './ui/PhotoSlides';

/**
 * A photo of the training ground behind the pages, faded under the page colour so text and
 * panels stay readable; as in the first version of the site. It is the photo on show, the same
 * one the title band of the pages shows clearly, and changes with it while the slideshow runs.
 */
export const PageBackdrop: FC<{ besideSidebar: boolean }> = ({ besideSidebar }) => (
  <div aria-hidden="true"
    className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${besideSidebar ? 'lg:left-sidebar' : ''}`}>
    <PhotoSlides />
    <div className="absolute inset-0 bg-bg/[0.88] dark:bg-bg/[0.9]" />
  </div>
);
