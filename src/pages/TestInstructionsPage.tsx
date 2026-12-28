import type { FC } from 'react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PlayIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { useSurveysList, useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { handleAuthError } from '../api/auth';
import { EmptyBlock, ErrorBlock, LoadingBlock, Notice, Page, Spinner } from '../components/ui';
import { FaceVerificationModal } from '../components/FaceVerificationModal';
import { Rule, Rules, ScoringRules } from '../components/HowTestsWork';
import { ViolationRules } from '../components/ViolationRules';
import { useNow } from '../hooks/useNow';
import { useTestStart } from '../hooks/useTestStart';
import { accessMinutesLeft, formatTimeLeft } from '../utils/candidateAccess';
import { startObstacle, surveyFacts, surveysOf } from '../utils/surveys';
import { activeViolationRules } from '../utils/violations';

/** What happens in a test, in the order it happens. The clock comes first: the server starts
 *  it with the button, before the face check. */
const STEPS = ['clock', 'face', 'answers', 'window', 'lost', 'end'] as const;

/**
 * The instructions of one test, read before it starts (owner, 2026-12-28): nothing has begun
 * here, and the button works once the person says they have read them.
 */
const TestInstructionsPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { data: me } = useUsersMeRetrieve();
  const now = useNow();
  const [hasRead, setHasRead] = useState(false);
  const surveysQuery = useSurveysList({ lang }, { query: { retry: 1 } });
  const { start, isStarting, error: startError, clearError, faceCheck } = useTestStart(() => { surveysQuery.refetch(); });

  if (surveysQuery.error && handleAuthError(surveysQuery.error)) {
    return null; // Already redirected to login
  }

  const back = { to: '/surveys/select', label: t('nav.tests') };
  const surveys = surveysOf(surveysQuery.data);
  const survey = surveys.find((one) => String(one.id) === id);

  if (!survey) {
    return (
      <Page hero title={t('instructions.title')} back={back}>
        <div className="panel">
          {surveysQuery.isLoading ? <LoadingBlock label={t('loading.surveys')} />
            : surveysQuery.error ? <ErrorBlock onRetry={() => surveysQuery.refetch()} />
            : <EmptyBlock title={t('instructions.gone')}
                action={<Link to="/surveys/select" className="btn btn-primary">{t('results.rules.chooseTest')}</Link>} />}
        </div>
      </Page>
    );
  }

  const isRunning = !!survey.has_active_session;
  const testRunning = surveys.some((one) => one.has_active_session);
  const obstacle = startObstacle(survey, testRunning, now, t);
  const rules = activeViolationRules(survey.violation_rules);
  // A candidate's test ends with their access: say so when that comes before its time limit
  const isCandidate = me?.work_domain === 'candidate';
  const accessLeft = isCandidate ? accessMinutesLeft(me.candidate_expires_at, now) : null;
  const accessEndsFirst = !isRunning && !obstacle && accessLeft !== null
    && !!survey.time_limit_minutes && accessLeft < survey.time_limit_minutes;

  return (
    <Page
      hero
      eyebrow={t('instructions.title')}
      title={survey.title || `#${survey.id}`}
      subtitle={survey.description || undefined}
      back={back}
    >
      {startError && <Notice tone="bad" className="mb-6" onDismiss={clearError}>{startError}</Notice>}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          <Rules id="instructions-steps" title={t('instructions.steps')}>
            {STEPS.map((step) => (
              <Rule key={step} name={t(`instructions.${step}`)}
                text={step === 'face' ? t('prestart.camera') : t(`instructions.${step}Text`)} />
            ))}
          </Rules>

          <section className="panel" aria-labelledby="instructions-monitoring">
            <div className="panel-head">
              <h2 id="instructions-monitoring" className="font-display text-[21px] font-semibold leading-snug">{t('prestart.monitoring')}</h2>
            </div>
            <div className="panel-body space-y-4 text-sm">
              <p className="leading-relaxed text-ink-2">
                {t(survey.video_recording_enabled === false ? 'prestart.recordingOff' : 'prestart.recordingOn')}
              </p>
              {rules.length > 0 && <ViolationRules rules={rules} />}
            </div>
          </section>

          <ScoringRules />
        </div>

        {/* The numbers of this test, and the button that starts it */}
        <aside className="panel overflow-hidden lg:sticky lg:top-6">
          <dl className="grid grid-cols-3 divide-x divide-line border-b border-line">
            {surveyFacts(survey, t).map(({ label, short, caption }) => (
              <div key={label} className="flex flex-col-reverse justify-end gap-1 px-4 py-3.5">
                <dt className="text-[12px] leading-tight text-ink-3">{caption}</dt>
                <dd className="font-display text-[28px] font-semibold leading-none tabular-nums">{short}</dd>
              </div>
            ))}
          </dl>
          <div className="space-y-4 p-5 text-sm">
            {obstacle && <Notice tone="warn">{obstacle}</Notice>}
            {/* A candidate has one test, and its end closes their access */}
            {isCandidate && !testRunning && !obstacle && <Notice tone="warn">{t('access.oneTest')}</Notice>}
            {accessEndsFirst && (
              <Notice tone="warn">
                {t('access.endsBeforeTest', {
                  time: formatTimeLeft(accessLeft ?? 0, t),
                  limit: survey.time_limit_minutes ?? 0,
                })}
              </Notice>
            )}

            {!isRunning && !obstacle && (
              <label className="flex cursor-pointer items-start gap-3 leading-relaxed">
                <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-flame"
                  checked={hasRead} onChange={(event) => setHasRead(event.target.checked)} />
                <span>{t('instructions.read')}</span>
              </label>
            )}
            <button type="button" onClick={() => start(survey)} className="btn btn-primary btn-xl w-full"
              disabled={isStarting || !!obstacle || (!isRunning && !hasRead)}>
              {isStarting ? <Spinner className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" aria-hidden="true" />}
              {t(isRunning ? 'test.continue' : 'surveySelection.startTest')}
            </button>
          </div>
        </aside>
      </div>

      <FaceVerificationModal {...faceCheck} />
    </Page>
  );
};

export default TestInstructionsPage;
