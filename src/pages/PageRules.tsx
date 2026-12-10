import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useSurveysList } from '../api/generated/respondentWebAPI';
import { handleAuthError } from '../api/auth';
import { EmptyBlock, ErrorBlock, LoadingBlock, Page } from '../components/ui';
import { ViolationRules } from '../components/ViolationRules';
import { activeViolationRules, type ViolationRule } from '../utils/violations';

type Survey = {
  id?: number;
  title?: string;
  time_limit_minutes?: number;
  questions_count?: number;
  passing_score?: number;
  violation_rules?: ViolationRule[];
  video_recording_enabled?: boolean;
};

/** The tests open to this person, each with its time, question count, pass mark and violation limits. */
const PageRules: FC = () => {
  const { t, lang } = useI18n();
  const surveysQuery = useSurveysList({ lang }, { query: { retry: 1 } });

  if (surveysQuery.error && handleAuthError(surveysQuery.error)) {
    return null; // Already redirected to login
  }

  const surveys = (Array.isArray(surveysQuery.data) ? surveysQuery.data : []) as Survey[];

  return (
    <Page
      title={t('rules.title')}
      subtitle={t('results.rules.lead')}
      actions={
        <Link to="/surveys/select" className="btn btn-primary btn-lg">
          {t('results.rules.chooseTest')}
        </Link>
      }
    >
      <p className="mb-6 max-w-[70ch] text-sm leading-relaxed text-ink-2">{t('prestart.camera')}</p>

      {surveysQuery.isLoading ? (
        <LoadingBlock label={t('loading.surveys')} />
      ) : surveysQuery.error ? (
        <ErrorBlock onRetry={() => surveysQuery.refetch()} />
      ) : surveys.length === 0 ? (
        <div className="panel">
          <EmptyBlock title={t('surveySelection.noSurveys')} />
        </div>
      ) : (
        <div className="space-y-6">
          {surveys.map((survey) => {
            if (!survey.id) return null;
            const facts: [string, string][] = [];
            if (survey.time_limit_minutes) facts.push([t('surveySelection.timeLimit'), `${survey.time_limit_minutes} ${t('common.minutes')}`]);
            if (survey.questions_count) facts.push([t('surveySelection.questions'), String(survey.questions_count)]);
            if (survey.passing_score) facts.push([t('surveySelection.passingScore'), `${survey.passing_score}%`]);
            const rules = activeViolationRules(survey.violation_rules);
            return (
              <section key={survey.id} className="panel" aria-labelledby={`rules-survey-${survey.id}`}>
                <div className="panel-head">
                  <h2 id={`rules-survey-${survey.id}`} className="panel-title">{survey.title || `#${survey.id}`}</h2>
                </div>
                <div className="panel-body space-y-5 text-sm">
                  {facts.length > 0 && (
                    <dl className={`grid grid-cols-1 gap-px overflow-hidden rounded-control border border-line bg-line ${facts.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                      {facts.map(([label, value]) => (
                        <div key={label} className="flex flex-col-reverse justify-end bg-surface px-4 py-3">
                          <dt className="mt-1 text-[13px] leading-snug text-ink-2">{label}</dt>
                          <dd className="tabular-nums text-2xl font-medium leading-none">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p className="text-ink-2">
                    {t(survey.video_recording_enabled === false ? 'prestart.recordingOff' : 'prestart.recordingOn')}
                  </p>
                  {rules.length > 0 && (
                    <div>
                      <h3 className="small-label mb-2">{t('prestart.monitoring')}</h3>
                      <ViolationRules rules={rules} />
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </Page>
  );
};

export default PageRules;
