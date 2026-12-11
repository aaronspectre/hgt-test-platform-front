import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useSurveysList } from '../api/generated/respondentWebAPI';
import { handleAuthError } from '../api/auth';
import { PlayIcon } from '@heroicons/react/20/solid';
import { VideoCameraIcon } from '@heroicons/react/24/outline';
import { EmptyBlock, ErrorBlock, LoadingBlock, Page, Stagger, StaggerItem } from '../components/ui';
import { photoFor } from '../photos';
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
      hero
      title={t('rules.title')}
      subtitle={t('results.rules.lead')}
      actions={
        <Link to="/surveys/select" className="btn btn-primary btn-xl">
          <PlayIcon className="h-4 w-4" aria-hidden="true" />
          {t('results.rules.chooseTest')}
        </Link>
      }
    >
      {/* What happens with the camera, for every test */}
      <div className="instrument mb-6 flex items-start gap-4 px-5 py-4 sm:items-center">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-flame/15 text-flame" aria-hidden="true">
          <VideoCameraIcon className="h-5 w-5" />
        </span>
        <p className="max-w-[80ch] text-sm leading-relaxed text-white/80">{t('prestart.camera')}</p>
      </div>

      {surveysQuery.isLoading ? (
        <div className="panel"><LoadingBlock label={t('loading.surveys')} /></div>
      ) : surveysQuery.error ? (
        <div className="panel"><ErrorBlock onRetry={() => surveysQuery.refetch()} /></div>
      ) : surveys.length === 0 ? (
        <div className="panel">
          <EmptyBlock title={t('surveySelection.noSurveys')} />
        </div>
      ) : (
        <Stagger className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2" delay={0.2} step={0.08}>
          {surveys.map((survey) => {
            if (!survey.id) return null;
            const facts: [string, string][] = [];
            if (survey.time_limit_minutes) facts.push([`${t('surveySelection.timeLimit')}, ${t('common.minutes')}`, String(survey.time_limit_minutes)]);
            if (survey.questions_count) facts.push([t('surveySelection.questions'), String(survey.questions_count)]);
            if (survey.passing_score) facts.push([t('surveySelection.passingScore'), `${survey.passing_score}%`]);
            const rules = activeViolationRules(survey.violation_rules);
            const photo = photoFor(survey.id);
            return (
              <StaggerItem key={survey.id}>
                <section className="panel overflow-hidden" aria-labelledby={`rules-survey-${survey.id}`}>
                  {/* The test's name on its photo, the same photo as on the list of tests */}
                  <div className="relative isolate flex min-h-[112px] items-end px-5 pb-4 pt-10">
                    <img src={photo.src} alt="" aria-hidden="true" loading="lazy"
                      className="absolute inset-0 -z-20 h-full w-full object-cover" style={{ objectPosition: photo.position }} />
                    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal-deep/90 via-charcoal-deep/55 to-charcoal-deep/20" />
                    <h2 id={`rules-survey-${survey.id}`}
                      className="font-display text-[22px] font-bold leading-tight text-white [text-shadow:0_2px_16px_rgb(0_0_0/0.4)]">
                      {survey.title || `#${survey.id}`}
                    </h2>
                  </div>
                  {facts.length > 0 && (
                    <dl className="grid border-b border-line" style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}>
                      {facts.map(([label, value], index) => (
                        <div key={label} className={`flex flex-col-reverse justify-end gap-1.5 px-5 py-4 ${index > 0 ? 'border-l border-line' : ''}`}>
                          <dt className="text-[13px] leading-snug text-ink-3">{label}</dt>
                          <dd className="font-display text-[30px] font-bold leading-none tabular-nums">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div className="panel-body space-y-5 text-sm">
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
              </StaggerItem>
            );
          })}
        </Stagger>
      )}
    </Page>
  );
};

export default PageRules;
