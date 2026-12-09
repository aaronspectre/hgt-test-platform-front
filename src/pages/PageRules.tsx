import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { Page } from '../components/ui';

// Text keys are `rules.<id>` and `rules.<id>Desc`
const RULES = [
  { id: 'timing', image: '/rule-1.png' },
  { id: 'scores', image: '/rule-2.png' },
  { id: 'assistiveTech', image: '/rule-3.png' },
  { id: 'noDeviceLock', image: '/rule-4.png' },
];

const PageRules: FC = () => {
  const { t } = useI18n();

  return (
    <Page
      photo="safetyBoard"
      title={t('rules.title')}
      subtitle={t('results.rules.lead')}
      actions={
        <Link to="/surveys/select" className="btn btn-primary btn-lg">
          {t('results.rules.chooseTest')}
        </Link>
      }
    >
      {/* One bordered block: the 1px gaps of the grid show the line colour as dividers */}
      <ol className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-2">
        {RULES.map((rule, index) => (
          <li key={rule.id} className="flex items-start gap-4 bg-surface p-5 md:gap-5 md:p-6">
            {/* The illustrations are drawn for a light background, so in both themes they sit on the same light plate as the logo */}
            <span className="logo-plate h-12 w-12 shrink-0 justify-center border border-line p-1 sm:h-16 sm:w-16 sm:p-1.5">
              <img src={rule.image} alt="" className="max-h-full max-w-full" />
            </span>
            <div className="min-w-0">
              <div className="caps font-mono tabular-nums">{String(index + 1).padStart(2, '0')}</div>
              <h2 className="mt-1 text-base font-semibold leading-snug">{t(`rules.${rule.id}`)}</h2>
              <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-ink-2">{t(`rules.${rule.id}Desc`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Page>
  );
};

export default PageRules;
