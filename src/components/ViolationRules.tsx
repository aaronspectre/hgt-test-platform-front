import type { FC } from 'react';
import { useI18n } from '../i18n';
import type { ViolationRule } from '../utils/violations';

/** The violations counted during a test, each with the count that ends it (or "recorded"). */
export const ViolationRules: FC<{ rules: ViolationRule[] }> = ({ rules }) => {
  const { t } = useI18n();
  return (
    <ul className="divide-y divide-line border-y border-line">
      {rules.map((rule) => (
        <li key={rule.type} className="flex items-baseline justify-between gap-4 py-2">
          <span>{t(`prestart.rule.${rule.type}`)}</span>
          <span className={`shrink-0 text-right text-[13px] ${rule.max_count > 0 ? 'font-semibold text-bad' : 'text-ink-3'}`}>
            {rule.max_count > 0 ? t('prestart.limit', { count: rule.max_count }) : t('prestart.recorded')}
          </span>
        </li>
      ))}
    </ul>
  );
};
