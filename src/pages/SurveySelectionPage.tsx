import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, CheckIcon, PlayIcon } from '@heroicons/react/20/solid';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../i18n';
import { useSurveysList, useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { handleAuthError } from '../api/auth';
import { EmptyBlock, ErrorBlock, LoadingBlock, Notice, Page, Rise, Spinner, Stagger, StaggerItem } from '../components/ui';
import { photoFor } from '../photos';
import { FaceVerificationModal } from '../components/FaceVerificationModal';
import { useNow } from '../hooks/useNow';
import { useTestStart } from '../hooks/useTestStart';
import { attemptsLocked, attemptsNote, startObstacle, surveyFacts, surveysOf, underConstruction, type Survey } from '../utils/surveys';

type Translate = (key: string, params?: Record<string, string | number>) => string;

type SurveyCardProps = {
  survey: Survey;
  t: Translate;
  /** Null for a test being prepared: shown, but nothing to choose */
  choice: { selected: boolean; onSelect: () => void } | null;
  note?: string | null;
};

/** One test of the list: its photo, name, facts and, when it can be chosen, the ring */
const SurveyCard: FC<SurveyCardProps> = ({ survey, t, choice, note }) => {
  const photo = photoFor(survey.id!);
  const facts = surveyFacts(survey, t);
  const isSelected = !!choice?.selected;
  const Shell = choice ? 'label' : 'div';
  return (
    <Shell
      className={`group relative flex overflow-hidden rounded-panel border bg-surface shadow-panel transition-[border-color,box-shadow,transform] duration-300 ${choice
        ? `cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${isSelected
          ? 'border-flame shadow-lift ring-1 ring-flame'
          : 'border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift'}`
        : 'border-dashed border-line opacity-75'}`}
    >
      {choice && (
        <input
          type="radio"
          name="survey"
          className="sr-only"
          checked={isSelected}
          onChange={choice.onSelect}
        />
      )}
      {/* A photo of the training ground that stays with this test */}
      <span className="relative hidden w-[132px] shrink-0 overflow-hidden sm:block" aria-hidden="true">
        <img src={photo.src} alt="" loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${choice ? 'group-hover:scale-110' : 'grayscale'}`}
          style={{ objectPosition: photo.position }} />
        <span className={`absolute inset-0 transition-colors duration-300 ${isSelected ? 'bg-flame/20' : 'bg-transparent'}`} />
      </span>

      <span className={`min-w-0 flex-1 p-5 ${choice ? 'pr-14' : ''}`}>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="text-[17px] font-semibold leading-snug">{survey.title || `#${survey.id}`}</span>
          {survey.has_active_session && <span className="tag tag-info">{t('test.continue')}</span>}
          {!choice && <span className="tag tag-warn">{t('surveySelection.underConstruction')}</span>}
        </span>
        {survey.description && (
          <span className="mt-1.5 block text-sm leading-relaxed text-ink-2">{survey.description}</span>
        )}
        {facts.length > 0 && (
          <span className="mt-4 flex flex-wrap gap-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <span key={label} title={label}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-sunken/70 py-1 pl-2.5 pr-3 text-[13px] text-ink-2">
                <Icon className="h-4 w-4 text-ink-3" aria-hidden="true" />
                {label}
                <b className="font-semibold tabular-nums text-ink">{value}</b>
              </span>
            ))}
          </span>
        )}
        {note && <span className="mt-3 block text-[13px] font-medium text-bad">{note}</span>}
      </span>

      {/* The mark: an empty ring, filled with a tick when chosen */}
      {choice && (
        <span aria-hidden="true"
          className={`absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors duration-200 ${isSelected ? 'border-flame bg-flame text-flame-ink' : 'border-line-strong bg-surface'}`}>
          <AnimatePresence initial={false}>
            {isSelected && (
              <motion.span key="tick" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 22 }}>
                <CheckIcon className="h-4 w-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      )}
    </Shell>
  );
};

/** The tests open to this person. A new one goes through its instructions first
 *  (TestInstructionsPage); one that already runs is continued from here, its time being short. */
const SurveySelectionPage: FC = () => {
  const { t, lang } = useI18n();
  const [selectedSurvey, setSelectedSurvey] = useState<number | null>(null);
  const { data: me } = useUsersMeRetrieve();
  const now = useNow();

  // Fetch surveys list
  const surveysQuery = useSurveysList({lang}, {
    query: {
      enabled: true,
      retry: 1,
      retryDelay: 1000,
    },
  });

  const { start, isStarting, error: startError, clearError, faceCheck } = useTestStart(() => { surveysQuery.refetch(); });

  const surveys = surveysOf(surveysQuery.data);
  // Tests being prepared go below the others, on their own and not to be chosen
  const offered = surveys.filter((survey) => survey.id && !underConstruction(survey));
  const preparing = surveys.filter((survey) => survey.id && underConstruction(survey));

  // With a single test on offer there is nothing to choose: select it straight away
  const onlySurveyId = offered.length === 1 ? offered[0].id : undefined;
  useEffect(() => {
    if (onlySurveyId) setSelectedSurvey((current) => current ?? onlySurveyId);
  }, [onlySurveyId]);

  // Handle authentication errors
  if (surveysQuery.error && handleAuthError(surveysQuery.error)) {
    return null; // Already redirected to login
  }

  const selected = surveys.find((survey) => survey.id === selectedSurvey);
  const testRunning = surveys.some((survey) => survey.has_active_session);
  const obstacle = selected ? startObstacle(selected, testRunning, now, t) : null;
  const isCandidate = me?.work_domain === 'candidate';

  return (
    <Page
      hero
      title={t('surveySelection.title')}
      subtitle={t('surveySelection.description')}
      back={{ to: '/', label: t('nav.results') }}
    >
      {startError && <Notice tone="bad" className="mb-6" onDismiss={clearError}>{startError}</Notice>}

      {surveysQuery.isLoading ? (
        <div className="panel"><LoadingBlock label={t('loading.surveys')} /></div>
      ) : surveysQuery.error ? (
        <div className="panel"><ErrorBlock onRetry={() => surveysQuery.refetch()} /></div>
      ) : surveys.length === 0 ? (
        <div className="panel">
          <EmptyBlock title={t('surveySelection.noSurveys')} />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
            {offered.length > 0 ? (
              <fieldset className="min-w-0">
                <legend className="sr-only">{t('surveySelection.title')}</legend>
                <Stagger className="space-y-4" delay={0.15} step={0.07}>
                  {offered.map((survey) => (
                    <StaggerItem key={survey.id}>
                      <SurveyCard
                        survey={survey}
                        t={t}
                        choice={{ selected: selectedSurvey === survey.id, onSelect: () => setSelectedSurvey(survey.id!) }}
                        note={attemptsLocked(survey, now) ? attemptsNote(survey.attempts_back_at, testRunning, t) : null}
                      />
                    </StaggerItem>
                  ))}
                </Stagger>
              </fieldset>
            ) : (
              <div className="panel">
                <EmptyBlock title={t('surveySelection.noneReady')} />
              </div>
            )}

            {preparing.length > 0 && (
              <section className="mt-10" aria-labelledby="preparing-title">
                <h2 id="preparing-title" className="font-display text-[20px] font-semibold leading-snug">
                  {t('surveySelection.preparingTitle')}
                </h2>
                <p className="mt-1 text-sm text-ink-2">{t('surveySelection.preparingNote')}</p>
                <Stagger className="mt-4 space-y-4" delay={0.2} step={0.07}>
                  {preparing.map((survey) => (
                    <StaggerItem key={survey.id}>
                      <SurveyCard survey={survey} t={t} choice={null} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </section>
            )}
          </div>

          {/* The chosen test, and the way to its instructions */}
          <Rise as="aside" delay={0.25} className="panel overflow-hidden lg:sticky lg:top-6">
            <div className="border-b border-line px-5 py-4">
              <h2 id="prestart-title" className="small-label">{t('prestart.chosen')}</h2>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p key={selected?.id ?? 'none'}
                  className={selected
                    ? 'mt-1.5 font-display text-[22px] font-semibold leading-snug tracking-[-0.01em]'
                    : 'mt-1.5 text-[15px] text-ink-2'}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}>
                  {selected?.title || t('prestart.chooseTest')}
                </motion.p>
              </AnimatePresence>
            </div>

            {selected && (
              <dl className="grid grid-cols-3 divide-x divide-line border-b border-line">
                {surveyFacts(selected, t).map(({ label, short, caption }) => (
                  <div key={label} className="flex flex-col-reverse justify-end gap-1 px-4 py-3.5">
                    <dt className="text-[12px] leading-tight text-ink-3">{caption}</dt>
                    <dd className="font-display text-[28px] font-semibold leading-none tabular-nums">{short}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="space-y-4 p-5 text-sm">
              {/* A candidate has one test, and its end closes their access */}
              {isCandidate && !testRunning && !obstacle && (
                <Notice tone="warn">
                  {t('access.oneTest')}{offered.length > 1 && ` ${t('access.oneOfTests')}`}
                </Notice>
              )}
              {obstacle && <Notice tone="warn">{obstacle}</Notice>}

              {selected?.has_active_session ? (
                <button type="button" onClick={() => start(selected)} disabled={isStarting} className="btn btn-primary btn-xl w-full">
                  {isStarting ? <Spinner className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" aria-hidden="true" />}
                  {t('test.continue')}
                </button>
              ) : selected && !obstacle ? (
                <>
                  <Link to={`/surveys/${selected.id}/start`} className="btn btn-primary btn-xl w-full">
                    {t('instructions.open')}
                    <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <p className="text-[13px] text-ink-3">{t('instructions.notYet')}</p>
                </>
              ) : (
                <button type="button" disabled className="btn btn-primary btn-xl w-full">{t('instructions.open')}</button>
              )}
            </div>
          </Rise>
        </div>
      )}

      <FaceVerificationModal {...faceCheck} />
    </Page>
  );
};

export default SurveySelectionPage;
