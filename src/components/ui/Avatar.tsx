import type { FC } from 'react';

const initialsOf = (name?: string | null) => {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '–';
  return (words[0][0] + (words[1]?.[0] ?? '')).toUpperCase();
};

/** Initials on a round tile in the blue of the logo flame. People have no photos in this system, so none is pretended. */
export const Avatar: FC<{ name?: string | null; className?: string }> = ({ name, className = 'h-9 w-9 text-[13px]' }) => (
  <span aria-hidden="true"
    className={`fill-brand-flame inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${className}`}>
    {initialsOf(name)}
  </span>
);
