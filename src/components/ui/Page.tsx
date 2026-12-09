import type { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/20/solid';

interface PageProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Whose or what the page is about, shown above the title (a person's name, their workplace) */
  eyebrow?: ReactNode;
  /** Buttons on the right of the title */
  actions?: ReactNode;
  back?: { to: string; label: string };
  children: ReactNode;
}

/** Standard page: the title row with the page's main action, then the content. */
export const Page: FC<PageProps> = ({ title, subtitle, eyebrow, actions, back, children }) => (
  <div className="mx-auto w-full max-w-page px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-9">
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
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-title">{title}</h1>
        {subtitle && <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-ink-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
    {children}
  </div>
);
