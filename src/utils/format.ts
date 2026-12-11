import type { LanguageCode } from '../i18n';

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

/** 2026-12-09 — today in the computer's own time zone, for file names. */
export const localDayStamp = (date: Date = new Date()): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Month names are written out here: the browser that renders the certificate PDF has no Uzbek
// month names, and Intl printed the date as "2026 M12 7"
const MONTHS: Record<LanguageCode, readonly string[]> = {
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
  'uz-cyrl': ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};

/** The calendar day in Tashkent: the PDF renderer's clock is not on Tashkent time */
const tashkentDay = (date: Date): { year: number; month: number; day: number } => {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tashkent', year: 'numeric', month: 'numeric', day: 'numeric',
    }).formatToParts(date);
    const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
    return { year: part('year'), month: part('month'), day: part('day') };
  } catch {
    return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  }
};

/**
 * The day with the month written out, as printed on the certificate:
 * "2026-yil 7-dekabr", "2026 йил 7 декабрь", "7 декабря 2026 г."
 */
export const formatLongDate = (iso: string, lang: LanguageCode): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const { year, month, day } = tashkentDay(date);
  const monthName = MONTHS[lang][month - 1];
  if (lang === 'ru') return `${day} ${monthName} ${year} г.`;
  if (lang === 'uz-cyrl') return `${year} йил ${day} ${monthName}`;
  return `${year}-yil ${day}-${monthName}`;
};
