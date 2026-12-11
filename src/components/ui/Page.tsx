import type { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/20/solid';
import { motion } from 'motion/react';
import { visitPhoto } from '../../photos';
import { EASE_OUT } from './easing';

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
   * (the photo of this visit, darkened), which settles into place as the page opens, and the
   * content rises over the band's lower edge. The moderators' pages keep the plain title row.
   */
  hero?: boolean;
  children: ReactNode;
}

const CONTAINER = 'mx-auto w-full max-w-page px-4 sm:px-6 lg:px-10';

/** Standard page: the title row with the page's main action, then the content. */
export const Page: FC<PageProps> = ({ title, subtitle, eyebrow, actions, back, hero = false, children }) => {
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
      <section className="relative isolate overflow-hidden pb-[88px] text-white [mask-image:linear-gradient(to_bottom,#000_calc(100%-64px),transparent)]">
        <img src={visitPhoto.src} alt="" aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full animate-settle object-cover"
          style={{ objectPosition: visitPhoto.position }} />
        {/* Darker on the left, where the title is, and towards the bottom */}
        <div aria-hidden="true" className="absolute inset-0 -z-10"
          style={{
            background: 'linear-gradient(90deg, rgb(14 16 19 / 0.86) 0%, rgb(14 16 19 / 0.62) 55%, rgb(14 16 19 / 0.38) 100%), linear-gradient(180deg, rgb(14 16 19 / 0.15) 0%, rgb(14 16 19 / 0.55) 100%)',
          }} />

        <div className={`${CONTAINER} pt-7 lg:pt-11`}>
          {back && (
            <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}>
              <Link to={back.to}
                className="-ml-1 mb-5 inline-flex items-center gap-1.5 rounded-control px-1 py-0.5 text-sm font-medium text-white/70 hover:text-white">
                <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                {back.label}
              </Link>
            </motion.div>
          )}
          <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div className="min-w-0">
              {eyebrow && (
                <motion.div className="mb-2.5 text-sm font-medium text-white/70"
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE_OUT }}>
                  {eyebrow}
                </motion.div>
              )}
              <motion.h1 className="display-title max-w-[26ch] text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.35)]"
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.05 }}>
                {title}
              </motion.h1>
              {subtitle && (
                <motion.div className="mt-3 max-w-[64ch] text-[15px] leading-relaxed text-white/75"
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
