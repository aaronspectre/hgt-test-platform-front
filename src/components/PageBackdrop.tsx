import { type FC, useState } from 'react';
import { randomPhoto } from '../photos';

/**
 * A photo of the training ground behind the pages, faded under the page colour so text and
 * panels stay readable; as in the first version of the site. A new photo is picked on each
 * visit and kept while the person moves between pages.
 */
export const PageBackdrop: FC<{ besideSidebar: boolean }> = ({ besideSidebar }) => {
  const [photo] = useState(randomPhoto);

  return (
    <div aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${besideSidebar ? 'lg:left-sidebar' : ''}`}>
      <img src={photo.src} alt="" className="h-full w-full object-cover"
        style={{ objectPosition: photo.position }} />
      <div className="absolute inset-0 bg-bg/[0.78] dark:bg-bg/[0.86]" />
    </div>
  );
};
