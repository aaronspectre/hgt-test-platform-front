import type { FC } from 'react';

const initialsOf = (name?: string | null) => {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '–';
  return (words[0][0] + (words[1]?.[0] ?? '')).toUpperCase();
};

/** Initials on a brand tile. People have no photos in this system, so none is pretended. */
export const Avatar: FC<{ name?: string | null; className?: string }> = ({ name, className = 'h-8 w-8 text-xs' }) => (
  <span aria-hidden="true"
    className={`inline-flex shrink-0 items-center justify-center rounded bg-brand-soft font-semibold text-brand ${className}`}>
    {initialsOf(name)}
  </span>
);
