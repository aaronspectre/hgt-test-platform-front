import type { FC } from 'react';

/** Several short facts on one line (a date, an attempt, a workplace), spaced apart instead of joined by dots. */
export const Meta: FC<{ parts: (string | null | undefined | false)[] }> = ({ parts }) => {
  const shown = parts.filter((part): part is string => !!part);
  if (shown.length === 0) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      {shown.map((part, index) => (
        <span key={`${index}-${part}`} className="inline-flex items-center gap-3">
          {index > 0 && <span className="h-3.5 w-px bg-line-strong" aria-hidden="true" />}
          {part}
        </span>
      ))}
    </span>
  );
};
