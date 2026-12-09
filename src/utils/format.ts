const pad = (value: number) => String(value).padStart(2, '0');

/** 09.12.2026 — the day-first form used in Uzbekistan, the same in every interface language. */
export const formatDate = (iso?: string | null): string => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
};

/** 09.12.2026, 16:05 */
export const formatDateTime = (iso?: string | null): string => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatDate(iso)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
