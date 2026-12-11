import type { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/20/solid';
import { motion } from 'motion/react';
import { useSlideshow } from '../../hooks/usePhotoSlideshow';
import { EASE_OUT } from './easing';
import { PhotoSlides } from './PhotoSlides';

interface PageProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Whose or what the page is about, shown above the title (a person's name, their workplace) */
  eyebrow?: ReactNode;
  /** Buttons on the right of the title */
  actions?: ReactNode;
  back?: { to: string; label: string };
  /**
   * The pages of the people who take tests: the title sits on a band of the training-ground photo
   * (the one on show, washed in the page's colour, so light in the light theme and dark in the
   * dark one), which settles into place as the page opens, and the content rises over the band's
   * lower edge. The moderators' pages keep the plain title row.
   */
  hero?: boolean;
  /** With `hero`: the photos follow one another while the page is open (the home page) */
  slideshow?: boolean;
  children: ReactNode;
}

const CONTAINER = 'mx-auto w-full max-w-page px-4 sm:px-6 lg:px-10';

/** Standard page: the title row with the page's main action, then the content. */
export const Page: FC<PageProps> = ({ title, subtitle, eyebrow, actions, back, hero = false, slideshow = false, children }) => {
  useSlideshow(hero && slideshow);

  if (!hero) {
    return (
      <div className={`${CONTAINER} pb-16 pt-6 lg:pt-9`}>
        {back && (
          <Link to={back.to}
            className="-ml-1 mb-4 inline-flex items-center gap-1.5 rounded-control px-1 py-0.5 text-sm font-medium text-ink-2 hover:text-brand">
            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <header className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="min-w-0">
            {eyebrow && <p className="mb-1 text-sm font-medium text-ink-2">{eyebrow}</p>}
            <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[30px]">{title}</h1>
            {subtitle && <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-ink-2">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
        {children}
      </div>
    );
  }

  return (
    <div>
      <section className="relative isolate overflow-hidden pb-[88px] [mask-image:linear-gradient(to_bottom,#000_calc(100%-64px),transparent)]">
        <PhotoSlides className="-z-20" openClass="animate-settle" nextClass="animate-drift" />
        {/* The page's colour over the photo: strongest on the left, where the title is */}
        <div aria-hidden="true" className="absolute inset-0 -z-10"
          style={{
            background: 'linear-gradient(90deg, rgb(var(--c-bg) / 0.94) 0%, rgb(var(--c-bg) / 0.86) 45%, rgb(var(--c-bg) / 0.6) 100%)',
          }} />

        <div className={`${CONTAINER} pt-7 lg:pt-11`}>
          {back && (
            <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
              <Link to={back.to}
                className="-ml-1 mb-5 inline-flex items-center gap-1.5 rounded-control px-1 py-0.5 text-sm font-medium text-ink-2 hover:text-brand">
                <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                {back.label}
              </Link>
            </motion.div>
          )}
          <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div className="min-w-0">
              {eyebrow && (
                <motion.div className="mb-2.5 text-sm font-medium text-ink-2"
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE_OUT }}>
                  {eyebrow}
                </motion.div>
              )}
              <motion.h1 className="display-title max-w-[28ch] text-ink"
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.05 }}>
                {title}
              </motion.h1>
              {subtitle && (
                <motion.div className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-ink-2"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.12 }}>
                  {subtitle}
                </motion.div>
              )}
            </div>
            {actions && (
              <motion.div className="flex flex-wrap items-center gap-2"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.18 }}>
                {actions}
              </motion.div>
            )}
          </header>
        </div>
      </section>

      <motion.div className={`${CONTAINER} relative -mt-[60px] pb-16`}
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.12 }}>
        {children}
      </motion.div>
    </div>
  );
};
