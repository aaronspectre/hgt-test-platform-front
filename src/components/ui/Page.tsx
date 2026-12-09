import type { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/20/solid';
import { PHOTOS, type PhotoKey } from '../../photos';

interface PageProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Short line above the title, for example the section the page belongs to */
  eyebrow?: ReactNode;
  /** Buttons on the right of the masthead */
  actions?: ReactNode;
  /** Which training-ground photo sits behind the masthead */
  photo?: PhotoKey;
  back?: { to: string; label: string };
  children: ReactNode;
}

/** Standard page: a masthead with the title and the page's main action, then the content column. */
export const Page: FC<PageProps> = ({ title, subtitle, eyebrow, actions, photo = 'ground', back, children }) => {
  const picture = PHOTOS[photo];

  return (
    <>
      <div className="masthead">
        <img className="masthead-photo" src={picture.src} alt="" style={{ objectPosition: picture.position }} />
        <div className="mx-auto flex max-w-page flex-wrap items-end justify-between gap-x-8 gap-y-4 px-4 py-6 sm:px-6 md:py-8">
          <div className="min-w-0">
            {back && (
              <Link to={back.to}
                className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-white/70 hover:text-white">
                <ArrowLeftIcon className="h-4 w-4" />
                {back.label}
              </Link>
            )}
            {eyebrow && <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/60">{eyebrow}</div>}
            <h1 className="text-2xl font-semibold leading-tight tracking-[-0.01em] md:text-[28px]">{title}</h1>
            {subtitle && <p className="mt-1.5 max-w-[62ch] text-[15px] leading-snug text-white/75">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      </div>
      <div className="mx-auto max-w-page px-4 py-6 sm:px-6 md:py-8">
        {children}
      </div>
    </>
  );
};
