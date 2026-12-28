import type { FC, ReactNode } from 'react';
import { useI18n } from '../i18n';
import { formatPoints } from '../utils/score';

/** What a question with 2 right answers, worth 1 point, earns (Answer.judge in the backend) */
const MULTIPLE_EXAMPLE = [
  { key: 'howto.example.both', points: 1 },
  { key: 'howto.example.one', points: 0.5 },
  { key: 'howto.example.bothAndWrong', points: 0.5 },
  { key: 'howto.example.oneAndWrong', points: 0 },
];

export const Rule: FC<{ name: string; text: string; children?: ReactNode }> = ({ name, text, children }) => (
  <div className="py-3.5 first:pt-0 last:pb-0">
    <dt className="font-semibold text-ink">{name}</dt>
    <dd className="mt-1 leading-relaxed text-ink-2">{text}{children}</dd>
  </div>
);

export const Rules: FC<{ id: string; title: string; children: ReactNode }> = ({ id, title, children }) => (
  <section className="panel" aria-labelledby={id}>
    <div className="panel-head"><h2 id={id} className="font-display text-[21px] font-semibold leading-snug">{title}</h2></div>
    <dl className="panel-body divide-y divide-line text-sm">{children}</dl>
  </section>
);

/** How answers and the whole test are scored: here and in the instructions before a test. */
export const ScoringRules: FC = () => {
  const { t } = useI18n();
  return (
    <Rules id="howto-scored" title={t('howto.scored.title')}>
      <Rule name={t('howto.single')} text={t('howto.singleText')} />
      <Rule name={t('howto.multiple')} text={t('howto.multipleText')}>
        <div className="mt-3 rounded-control bg-sunken px-4 py-3">
          <p className="small-label">{t('howto.example')}</p>
          <ul className="mt-1.5 divide-y divide-line">
            {MULTIPLE_EXAMPLE.map(({ key, points }) => (
              <li key={key} className="flex items-baseline justify-between gap-4 py-1.5">
                <span>{t(key)}</span>
                <b className="font-semibold tabular-nums text-ink">{formatPoints(points)}</b>
              </li>
            ))}
          </ul>
        </div>
      </Rule>
      <Rule name={t('howto.empty')} text={t('howto.emptyText')} />
      <Rule name={t('howto.result')} text={t('howto.resultText')} />
      <Rule name={t('howto.ending')} text={t('howto.endingText')} />
    </Rules>
  );
};

/** How the questions are chosen and the result counted, the same for every test. A candidate
 *  has no work domain or level of the gas staff, so those two are left out for them. */
export const HowTestsWork: FC<{ isCandidate: boolean }> = ({ isCandidate }) => {
  const { t } = useI18n();
  return (
    <div className="mb-8 grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
      <Rules id="howto-chosen" title={t('howto.chosen.title')}>
        <Rule name={t('howto.random')} text={t('howto.randomText')} />
        {!isCandidate && <Rule name={t('howto.domain')} text={t('howto.domainText')} />}
        <Rule name={t('howto.categories')} text={t('howto.categoriesText')} />
        {!isCandidate && <Rule name={t('howto.level')} text={t('howto.levelText')} />}
      </Rules>
      <ScoringRules />
    </div>
  );
};
