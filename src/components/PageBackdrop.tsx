import type { FC } from 'react';
import { visitPhoto } from '../photos';

/**
 * A photo of the training ground behind the pages, faded under the page colour so text and
 * panels stay readable; as in the first version of the site. The photo is picked once per
 * visit (`visitPhoto`), the same one the title band of the pages shows clearly.
 */
export const PageBackdrop: FC<{ besideSidebar: boolean }> = ({ besideSidebar }) => (
  <div aria-hidden="true"
    className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${besideSidebar ? 'lg:left-sidebar' : ''}`}>
    <img src={visitPhoto.src} alt="" className="h-full w-full object-cover"
      style={{ objectPosition: visitPhoto.position }} />
    <div className="absolute inset-0 bg-bg/[0.88] dark:bg-bg/[0.9]" />
  </div>
);
