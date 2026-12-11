import type { FC } from 'react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useSlidePhoto } from '../../hooks/usePhotoSlideshow';

/**
 * The training-ground photo on show (the slideshow in `photos.ts`), filling its positioned parent.
 * When the slideshow moves on, the next photo fades in over it. `openClass` animates the photo the
 * element opened with (a page's push-in), `nextClass` the ones that follow (a slow zoom).
 */
export const PhotoSlides: FC<{ className?: string; openClass?: string; nextClass?: string }> = ({
  className = '',
  openClass = '',
  nextClass = '',
}) => {
  const { step, photo } = useSlidePhoto();
  const [openedAt] = useState(step);
  return (
    <AnimatePresence initial={false}>
      <motion.img
        key={step}
        src={photo.src}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full object-cover ${step === openedAt ? openClass : nextClass} ${className}`}
        style={{ objectPosition: photo.position }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.6, ease: 'easeInOut' }}
      />
    </AnimatePresence>
  );
};
