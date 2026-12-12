import type { FC, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDownTrayIcon, ChevronRightIcon } from '@heroicons/react/20/solid';
import { MODERATOR_USERS_KEY, useModeratorUserDetails, useModeratorUsers, useModeratorSurveys } from '../api/moderator';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import type { ModeratorUsersRetrieve200 } from '../api/generated/models';
import { useI18n } from '../i18n';
import { customInstance } from '../api/mutator/custom-instance';
import type { Column } from "../components/DataTable.tsx";
import { DataTable } from "../components/DataTable.tsx";
import { StatusBadge } from "../components/StatusBadge.tsx";
import { Avatar, EmptyBlock, ErrorBlock, LoadingBlock, Modal, Notice, Page, Spinner } from '../components/ui';
import { useDebounce } from '../hooks/useDebounce';
import { formatDate, formatDateTime, localDayStamp } from '../utils/format';
import { saveBlob } from '../utils/saveBlob';
import { VERDICT_TAG, formatPoints, verdictOf } from '../utils/score';

/** A row of the employees list, as far as this page reads it */
type Employee = {
  id: number;
  name?: string;
  branch?: string | null;
  position?: string | null;
  position_uz?: string | null;
  position_uz_cyrl?: string | null;
  position_ru?: string | null;
  position_name_uz?: string | null;
  position_name_uz_cyrl?: string | null;
  position_name_ru?: string | null;
  employee_data?: { position?: string; branch?: string } | null;
  total_attempts?: number;
  // The numbers below are those of the best finished test (of the chosen test, when one is
  // chosen); all null for someone who finished none
  best_score?: number | null;
  total_question_count?: number | null;
  total_correct_answers?: number | null;
  partly_correct_answers?: number | null;
  points_earned?: number | null;
  points_total?: number | null;
  status?: string;
  /** When the person last started a test (of the chosen ones, when a test or days are chosen) */
  last_survey_attempt?: string | null;
};

type EmployeesResponse = Employee[] | { results?: Employee[]; count?: number } | undefined;

/** One attempt in the test history of an employee */
type HistoryItem = {
  id?: string;
  survey?: { title?: string };
  attempt_number?: number;
  status?: string;
  score?: number | null;
  total_points?: number | null;
  started_at?: string | null;
};

/** A person's attempts at one test: `limit` in a row; once all are used they come back
 *  24 hours after the last one (`back_at`), or when a moderator gives them back */
type AttemptsItem = {
  survey: { id: number; title: string; is_active: boolean };
  limit: number;
  used: number;
  left: number;
  back_at: string | null;
  last_reset_at: string | null;
  last_reset_by: string | null;
};

type EmployeeDetails = Omit<ModeratorUsersRetrieve200, 'survey_history' | 'total_statistics'> & {
  status?: string;
  employee_data?: { position?: string; branch?: string } | null;
  survey_history?: HistoryItem[];
  total_statistics?: Record<string, unknown>;
  attempts?: AttemptsItem[];
};

// is_active false: a switched-off test, still listed for its past results
type SurveyOption = { id?: number; title?: string; is_active?: boolean };

/** 80 stays 80, 73.9575 becomes 73.96 */
const formatScore = (value: unknown): string => {
  const score = Number(value || 0);
  return Number.isInteger(score) ? String(score) : score.toFixed(2);
};

const AdminEmployeesPage: FC = () => {
  const {t, lang} = useI18n();
  const navigate = useNavigate();
  const [testStatus, setTestStatus] = useState<string>('');
  const [selectedSurvey, setSelectedSurvey] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [search, setSearch] = useState<string>('');
  // Branch and position are 1C's free text: the server finds those that contain what is typed
  const [branch, setBranch] = useState<string>('');
  const [position, setPosition] = useState<string>('');
  const [workDomain, setWorkDomain] = useState<string>('');
  const [level, setLevel] = useState<string>('');
  // Days of the tests asked about ("2026-12-31"); the numbers of a row are then about those tests
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  // On phones the second row of filters opens on request
  const [moreFilters, setMoreFilters] = useState(false);
  // ?user=<id>: the skills map opens a person's panel here
  const [searchParams] = useSearchParams();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(() => Number(searchParams.get('user')) || null);
  // "End access now" for a candidate: asked inline in the drawer, for this user id
  const [confirmEndFor, setConfirmEndFor] = useState<number | null>(null);
  const [endingAccess, setEndingAccess] = useState(false);
  const [endAccessFailed, setEndAccessFailed] = useState(false);
  // "Give attempts back": the test being given back now, and one that failed
  const [resettingSurvey, setResettingSurvey] = useState<number | null>(null);
  const [resetFailedFor, setResetFailedFor] = useState<number | null>(null);

  // Debounce search input to avoid too many API calls
  const debouncedSearch = useDebounce(search, 500);
  const debouncedBranch = useDebounce(branch.trim(), 500);
  const debouncedPosition = useDebounce(position.trim(), 500);

  // API query parameters: the list and the Excel file are filtered alike
  const queryParams = useMemo(() => ({
    search: debouncedSearch || undefined,
    status: testStatus || undefined,
    survey: selectedSurvey ? Number(selectedSurvey) : undefined,
    branch: debouncedBranch || undefined,
    position: debouncedPosition || undefined,
    work_domain: workDomain || undefined,
    level: level || undefined,
    date_from: dateFrom || undefined,
    date_to: dateTo || undefined,
  }), [debouncedSearch, testStatus, selectedSurvey, debouncedBranch, debouncedPosition, workDomain, level, dateFrom, dateTo]);
  const filtersKey = Object.values(queryParams).join('|');

  // Fetch users list
  const usersQuery = useModeratorUsers(queryParams);

  // Fetch surveys list for filter dropdown
  const surveysQuery = useModeratorSurveys();
  const queryClient = useQueryClient();
  const usersData = usersQuery.data as unknown as EmployeesResponse;
  const users: Employee[] = useMemo(
    () => (Array.isArray(usersData) ? usersData : usersData?.results) || [],
    [usersData],
  );
  // The server sends one page of the list; `count` is how many employees match in all
  const totalFound = !Array.isArray(usersData) && typeof usersData?.count === 'number' ? usersData.count : users.length;
  const surveys = ((surveysQuery.data as unknown as SurveyOption[][] | undefined) || []).flat();

  // Check if there are any users to export
  const hasUsers = users.length > 0;
  const canExport = hasUsers && !usersQuery.isLoading;
  const moreFiltersOn = [branch, position, workDomain, level, dateFrom || dateTo].filter(Boolean).length;
  const hasFilters = !!(search || testStatus || selectedSurvey || moreFiltersOn);

  // Suggestions for the branch and position fields: the spellings in the list as it is now
  const suggestions = useMemo(() => {
    const unique = (values: (string | null | undefined)[]) =>
      [...new Set(values.map((value) => (value || '').trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b))
        .slice(0, 500);
    return {
      branches: unique(users.map((user) => user.employee_data?.branch || user.branch)),
      positions: unique(users.map((user) => user.employee_data?.position || user.position)),
    };
  }, [users]);

  // Fetch selected user details
  const userDetailsQuery = useModeratorUserDetails(selectedUserId ?? undefined);

  const selectedUser = userDetailsQuery.data as EmployeeDetails | undefined;
  const selectedUserBranch = selectedUser?.employee_data?.branch || selectedUser?.branch;
  const selectedUserPosition = selectedUser?.employee_data?.position || selectedUser?.position;
  const selectedUserHistory = selectedUser?.survey_history || [];
  const selectedUserAttempts = selectedUser?.attempts || [];
  // A read-only moderator gets no buttons that change things
  const { data: me } = useUsersMeRetrieve();
  const readOnly = !!me?.is_readonly;
  const isCandidate = selectedUser?.work_domain === 'candidate';
  const candidateEnd = isCandidate ? selectedUser?.candidate_expires_at : null;
  const candidateEnded = !!candidateEnd && new Date(candidateEnd).getTime() <= Date.now();

  const endCandidateAccess = async () => {
    if (!selectedUserId) return;
    setEndingAccess(true);
    setEndAccessFailed(false);
    try {
      await customInstance({ method: 'POST', url: `/api/moderator/users/${selectedUserId}/end-candidate-access/` });
      await userDetailsQuery.refetch();
      // The list is kept for a few minutes (REVIEW.md L26): it has to show the change now
      queryClient.invalidateQueries({ queryKey: [MODERATOR_USERS_KEY] });
      setConfirmEndFor(null);
    } catch {
      setEndAccessFailed(true);
    } finally {
      setEndingAccess(false);
    }
  };

  // All of a person's attempts at a test back at once, without the 24 hours
  const resetAttempts = async (surveyId: number) => {
    if (!selectedUserId) return;
    setResettingSurvey(surveyId);
    setResetFailedFor(null);
    try {
      await customInstance({
        method: 'POST',
        url: `/api/moderator/users/${selectedUserId}/reset-attempts/`,
        data: { survey_id: surveyId },
      });
      await userDetailsQuery.refetch();
    } catch {
      setResetFailedFor(surveyId);
    } finally {
      setResettingSurvey(null);
    }
  };

  // Helper function to get localized position from employee_data
  const getLocalizedPosition = (user: Employee) => {
    // Get position from employee_data if available
    if (user.employee_data?.position) {
      return user.employee_data.position;
    }
    // Fallback to old fields for backward compatibility
    switch (lang) {
      case 'uz':
        return user.position_uz || user.position_name_uz || user.position || '';
      case 'uz-cyrl':
        return user.position_uz_cyrl || user.position_name_uz_cyrl || user.position || '';
      case 'ru':
        return user.position_ru || user.position_name_ru || user.position || '';
      default:
        return user.position_ru || user.position_name_ru || user.position || '';
    }
  };

  // The filtered list as an Excel file: a sheet of the people and one of every test they took
  const handleExportToExcel = async () => {
    try {
      setIsExporting(true);
      setExportFailed(false);

      // Map lang to API format (uz, ru, uz-cyrl)
      const apiLang = lang === 'uz-cyrl' ? 'uz-cyrl' : lang === 'ru' ? 'ru' : 'uz';

      // The file has what the list has: the same filters
      const exportParams = { ...queryParams, lang: apiLang };

      const response = await customInstance<Blob>({
        method: 'GET',
        url: '/api/moderator/users/export/',
        params: exportParams,
        responseType: 'blob',
      });

      // The day here, not in UTC: before 05:00 in Tashkent the file had yesterday's date (REVIEW.md L24)
      saveBlob(response, `employees_export_${localDayStamp()}.xlsx`);
    } catch (error) {
      console.error('Failed to export to Excel:', error);
      setExportFailed(true);
    } finally {
      setIsExporting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setTestStatus('');
    setSelectedSurvey('');
    setBranch('');
    setPosition('');
    setWorkDomain('');
    setLevel('');
    setDateFrom('');
    setDateTo('');
  };

  // A number the row does not have (no finished test) is shown as a dash and sorted last
  const dash = <span className="text-ink-3">—</span>;
  const sortable = (value?: number | null): number => (value == null ? -1 : value);

  // Headings of the number columns sit over their numbers and take two lines where the screen is narrow.
  // The "!" is needed because `.data-table th` in index.css outweighs plain utilities.
  const numberHead = '!text-right !whitespace-normal xl:!whitespace-nowrap [&>button]:text-right';
  // The extra right padding puts each number under the end of its heading, left of the sort arrows
  const numberCell = 'text-right tabular-nums !pr-[34px]';
  // The secondary numbers are left out on phones
  const fromTablet = 'hidden md:table-cell';

  // Define table columns
  const columns: Column<Employee>[] = [
    {
      key: 'name',
      title: t('table.name'),
      sortable: true,
      render: (value, user) => {
        const workplace = [getLocalizedPosition(user), user.branch].filter(Boolean).join(', ');
        return (
          <div className="md:min-w-[12rem]">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setSelectedUserId(user.id);
              }}
              aria-haspopup="dialog"
              className="text-left font-medium hover:text-brand hover:underline"
            >
              {value || t('admin.na')}
            </button>
            {workplace && <div className="mt-0.5 text-[13px] text-ink-3">{workplace}</div>}
          </div>
        );
      }
    },
    {
      key: 'last_survey_attempt',
      title: t('mod.col.lastTest'),
      sortable: true,
      className: `${numberCell} hidden lg:table-cell whitespace-nowrap`,
      headerClassName: `${numberHead} hidden lg:table-cell`,
      sortValue: (user) => (user.last_survey_attempt ? Date.parse(user.last_survey_attempt) : -1),
      render: (_, user) => (user.last_survey_attempt ? formatDate(user.last_survey_attempt) : dash)
    },
    {
      key: 'total_attempts',
      title: t('admin.totalAttempts'),
      sortable: true,
      className: `${numberCell} ${fromTablet}`,
      headerClassName: `${numberHead} ${fromTablet}`,
      sortValue: (user) => user.total_attempts ?? 0,
      render: (_, user) => user.total_attempts ?? 0
    },
    {
      key: 'total_question_count',
      title: t('session.totalQuestions'),
      sortable: true,
      className: `${numberCell} ${fromTablet}`,
      headerClassName: `${numberHead} ${fromTablet}`,
      sortValue: (user) => sortable(user.total_question_count),
      render: (_, user) => user.total_question_count ?? dash
    },
    {
      key: 'total_correct_answers',
      title: t('session.correctAnswers'),
      sortable: true,
      className: `${numberCell} ${fromTablet}`,
      headerClassName: `${numberHead} ${fromTablet}`,
      // Right in full first; of equal ones, more partly right answers first
      sortValue: (user) => sortable(user.total_correct_answers) + (user.partly_correct_answers ?? 0) / 1000,
      render: (_, user) => {
        if (user.total_correct_answers == null) return dash;
        const partly = user.partly_correct_answers ?? 0;
        return (
          <>
            {user.total_correct_answers}
            {partly > 0 && (
              <span className="ml-1 text-[13px] text-warn" title={t('mod.col.partlyHint', { count: partly })}>
                +{partly}
              </span>
            )}
          </>
        );
      }
    },
    {
      key: 'points',
      title: t('mod.col.points'),
      sortable: true,
      className: `${numberCell} ${fromTablet} whitespace-nowrap`,
      headerClassName: `${numberHead} ${fromTablet}`,
      sortValue: (user) => sortable(user.points_earned),
      render: (_, user) => user.points_earned == null ? dash : (
        <>
          {formatPoints(user.points_earned)}
          <span className="text-ink-3"> / {user.points_total ?? 0}</span>
        </>
      )
    },
    {
      key: 'final_score',
      title: t('table.finalScore'),
      sortable: true,
      className: numberCell,
      headerClassName: `${numberHead} max-md:w-px`,
      // The score of the best finished test, out of 100: the row's main number
      sortValue: (user) => sortable(user.best_score),
      render: (_, user) => user.best_score == null ? dash : (
        <span className="text-[15px] font-medium">{user.best_score}</span>
      )
    },
    {
      key: 'actions',
      title: '',
      className: 'w-px whitespace-nowrap !pl-0',
      render: () => (
        <div className="flex items-center justify-end gap-1 text-ink-3">
          <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
        </div>
      )
    }
  ];

  const details: [string, ReactNode][] = selectedUser ? [
    [t('auth.login'), <span className="tabular-nums">{selectedUser.login || '—'}</span>],
    ...(selectedUser.phone ? [[t('auth.phone'), <span className="tabular-nums">{selectedUser.phone}</span>] as [string, ReactNode]] : []),
    ...(selectedUserBranch ? [[t('table.branch'), selectedUserBranch] as [string, ReactNode]] : []),
    ...(selectedUserPosition ? [[t('table.position'), selectedUserPosition] as [string, ReactNode]] : []),
    [t('table.dateJoined'), <span className="tabular-nums">{formatDate(selectedUser.date_joined)}</span>],
    [t('table.lastLogin'), <span className="tabular-nums">{formatDateTime(selectedUser.last_login)}</span>],
    ...(candidateEnd ? [[t('mod.candidate.accessUntil'), (
      <span className="flex flex-wrap items-center gap-2">
        <span className="tabular-nums">{formatDateTime(candidateEnd)}</span>
        {candidateEnded && <span className="tag tag-bad">{t('mod.candidate.accessEnded')}</span>}
      </span>
    )] as [string, ReactNode]] : []),
    // Shown only when the server sends it: the details response has no status field today
    ...(selectedUser.status ? [[t('table.status'), <StatusBadge status={selectedUser.status} />] as [string, ReactNode]] : []),
  ] : [];

  const statistics: [string, string][] = selectedUser?.total_statistics ? [
    [t('admin.totalAttempts'), String(selectedUser.total_statistics.total_attempts || 0)],
    [t('admin.completedTests'), String(selectedUser.total_statistics.passed_attempts || 0)],
    [t('admin.bestScore'), formatScore(selectedUser.total_statistics.best_score)],
    [t('admin.averageScore'), formatScore(selectedUser.total_statistics.average_score)],
  ] : [];

  return (
    <Page
      title={t('nav.employees')}
      subtitle={t('mod.employees.subtitle')}
      actions={
        <button
          type="button"
          onClick={handleExportToExcel}
          disabled={!canExport || isExporting}
          className="btn btn-primary"
        >
          {isExporting
            ? <Spinner className="h-4 w-4" />
            : <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />}
          {isExporting ? t('admin.exporting') : t('admin.exportToExcel')}
        </button>
      }
    >
      {exportFailed && (
        <Notice tone="bad" className="mb-4" onDismiss={() => setExportFailed(false)}>
          {t('admin.exportError')}
        </Notice>
      )}

      {/* Filters: two rows above the table, stacked on phones */}
      <div className="mb-4 space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-auto sm:min-w-[14rem] sm:flex-[2] lg:max-w-xs">
          <label htmlFor="employees-search" className="field-label">{t('mod.filter.search')}</label>
          <input
            id="employees-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('mod.filter.searchPlaceholder')}
            autoComplete="off"
            className="input h-10"
          />
        </div>
        <div className="min-w-[9.5rem] flex-1 lg:max-w-[12rem]">
          <label htmlFor="employees-status" className="field-label">{t('table.status')}</label>
          <select
            id="employees-status"
            value={testStatus}
            onChange={(e) => setTestStatus(e.target.value)}
            className="input h-10"
          >
            <option value="">{t('admin.allStatuses')}</option>
            {(['passed', 'failed', 'active', 'never_started'] as const).map((s) => (
              <option key={s} value={s}>{t(`mod.filter.status.${s}`)}</option>
            ))}
          </select>
        </div>
        <div className="min-w-[9.5rem] flex-1 sm:flex-[1.5] lg:max-w-[18rem]">
          <label htmlFor="employees-test" className="field-label">{t('history.test')}</label>
          <select
            id="employees-test"
            value={selectedSurvey}
            onChange={(e) => setSelectedSurvey(e.target.value)}
            className="input h-10"
          >
            <option value="">{t('admin.allSurveys')}</option>
            {surveys.map((survey) => (
              <option key={survey.id} value={survey.id}>
                {survey.is_active === false ? t('mod.filter.switchedOff', { title: survey.title ?? '' }) : survey.title}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => setMoreFilters((open) => !open)}
          aria-expanded={moreFilters}
          aria-controls="employees-more-filters"
          className="btn btn-outline sm:hidden"
        >
          {moreFiltersOn ? t('mod.filter.moreOn', { count: moreFiltersOn }) : t('mod.filter.more')}
        </button>
        {hasFilters && (
          <button type="button" onClick={resetFilters} className="btn btn-ghost">
            {t('mod.filter.reset')}
          </button>
        )}
        {!usersQuery.isLoading && !usersQuery.error && (
          <p className="ml-auto pb-2.5 text-[13px] tabular-nums text-ink-2" role="status">
            {t('mod.found', { count: totalFound })}
          </p>
        )}
      </div>
      <div id="employees-more-filters" className={`${moreFilters ? 'flex' : 'hidden'} flex-wrap items-end gap-3 sm:flex`}>
        <div className="min-w-[11rem] flex-1 lg:max-w-[16rem]">
          <label htmlFor="employees-branch" className="field-label">{t('table.branch')}</label>
          <input
            id="employees-branch"
            type="text"
            list="employees-branches"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            placeholder={t('mod.filter.all')}
            autoComplete="off"
            className="input h-10"
          />
          <datalist id="employees-branches">
            {suggestions.branches.map((name) => <option key={name} value={name} />)}
          </datalist>
        </div>
        <div className="min-w-[11rem] flex-1 lg:max-w-[16rem]">
          <label htmlFor="employees-position" className="field-label">{t('table.position')}</label>
          <input
            id="employees-position"
            type="text"
            list="employees-positions"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder={t('mod.filter.all')}
            autoComplete="off"
            className="input h-10"
          />
          <datalist id="employees-positions">
            {suggestions.positions.map((name) => <option key={name} value={name} />)}
          </datalist>
        </div>
        <div className="min-w-[9.5rem] flex-1 lg:max-w-[12rem]">
          <label htmlFor="employees-domain" className="field-label">{t('mod.filter.domain')}</label>
          <select
            id="employees-domain"
            value={workDomain}
            onChange={(e) => setWorkDomain(e.target.value)}
            className="input h-10"
          >
            <option value="">{t('mod.filter.all')}</option>
            {(['natural_gas', 'lpg_gas', 'both', 'candidate'] as const).map((domain) => (
              <option key={domain} value={domain}>{t(`mod.filter.domain.${domain}`)}</option>
            ))}
          </select>
        </div>
        <div className="min-w-[9.5rem] flex-1 lg:max-w-[12rem]">
          <label htmlFor="employees-level" className="field-label">{t('mod.filter.level')}</label>
          <select
            id="employees-level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="input h-10"
          >
            <option value="">{t('mod.filter.all')}</option>
            {(['junior', 'engineer', 'senior'] as const).map((value) => (
              <option key={value} value={value}>{t(`mod.filter.level.${value}`)}</option>
            ))}
          </select>
        </div>
        <fieldset className="min-w-0">
          <legend className="field-label">{t('mod.filter.period')}</legend>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label={t('mod.filter.from')}
              className="input h-10 w-[10.5rem]"
            />
            <span className="text-ink-3" aria-hidden="true">–</span>
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label={t('mod.filter.to')}
              className="input h-10 w-[10.5rem]"
            />
          </div>
        </fieldset>
      </div>
      </div>

      {usersQuery.error ? (
        <ErrorBlock description={t('error.employeeData')} onRetry={() => usersQuery.refetch()} />
      ) : usersQuery.isLoading ? (
        <div className="panel space-y-3 p-5" role="status" aria-label={t('loading.employees')}>
          {[0, 1, 2, 3, 4, 5].map((row) => <div key={row} className="skeleton h-10" />)}
        </div>
      ) : !hasUsers ? (
        <div className="panel">
          <EmptyBlock
            title={t('admin.noEmployees')}
            description={hasFilters ? t('mod.empty.filtered') : undefined}
            action={hasFilters
              ? <button type="button" onClick={resetFilters} className="btn btn-outline">{t('mod.filter.reset')}</button>
              : undefined}
          />
        </div>
      ) : (
        <>
          {totalFound > users.length && (
            <Notice tone="warn" className="mb-4">
              {t('mod.truncated', { shown: users.length, total: totalFound })}
            </Notice>
          )}
          <DataTable
            // A new filter starts from the first page again
            key={filtersKey}
            data={users}
            columns={columns}
            itemsPerPage={10}
            showPagination={true}
            emptyMessage={t('admin.noEmployees')}
            onRowClick={(user: Employee) => setSelectedUserId(user.id)}
          />
        </>
      )}

      {/* One employee: personal data, totals and every attempt */}
      <Modal
        isOpen={!!selectedUserId}
        onClose={() => setSelectedUserId(null)}
        variant="drawer"
        size="xl"
        title={selectedUser ? (
          <span className="flex items-center gap-3">
            <Avatar name={selectedUser.name} className="h-10 w-10 text-sm" />
            <span className="min-w-0">
              <span className="block">{selectedUser.name || t('admin.na')}</span>
              <span className="block text-[13px] font-normal text-ink-2">{t('admin.aboutEmployee')}</span>
            </span>
          </span>
        ) : t('admin.aboutEmployee')}
      >
        {userDetailsQuery.isLoading ? (
          <LoadingBlock />
        ) : userDetailsQuery.error ? (
          <ErrorBlock title={t('admin.errorLoadingDetails')} onRetry={() => userDetailsQuery.refetch()} />
        ) : selectedUser ? (
          <div className="space-y-6 pb-2">
            <dl className="divide-y divide-line rounded-control border border-line text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 px-4 py-2.5 sm:grid-cols-[13rem_minmax(0,1fr)]">
                  <dt className="text-ink-2">{label}</dt>
                  <dd className="min-w-0 break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>

            {/* A candidate's access can be ended before its time */}
            {isCandidate && !candidateEnded && !readOnly && (
              confirmEndFor === selectedUserId ? (
                <div className="rounded-control border border-line bg-sunken p-4 text-sm" role="group" aria-labelledby="end-access-title">
                  <p id="end-access-title" className="font-semibold">{t('mod.candidate.endAccessTitle')}</p>
                  <p className="mt-1 text-ink-2">{t('mod.candidate.endAccessMessage', { name: selectedUser.name || '' })}</p>
                  {endAccessFailed && <p className="field-error" role="alert">{t('mod.candidate.endAccessFailed')}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className="btn btn-danger-solid" disabled={endingAccess} onClick={endCandidateAccess}>
                      {endingAccess && <Spinner className="h-4 w-4" />}
                      {t('mod.candidate.endAccess')}
                    </button>
                    <button type="button" className="btn btn-outline" disabled={endingAccess}
                      onClick={() => { setConfirmEndFor(null); setEndAccessFailed(false); }}>
                      {t('cancel')}
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="btn btn-danger" onClick={() => setConfirmEndFor(selectedUserId)}>
                  {t('mod.candidate.endAccess')}
                </button>
              )
            )}

            {statistics.length > 0 && (
              <section aria-labelledby="employee-statistics-title">
                <h3 id="employee-statistics-title" className="small-label mb-2">{t('admin.totalStatistics')}</h3>
                <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-control border border-line bg-line sm:grid-cols-4">
                  {statistics.map(([label, value]) => (
                    <div key={label} className="flex flex-col-reverse justify-end bg-surface px-4 py-3">
                      <dt className="mt-1 text-[13px] leading-snug text-ink-2">{label}</dt>
                      <dd className="tabular-nums text-2xl font-medium leading-none">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {/* Attempts per test, and giving them back (owner, 2026-12-11) */}
            {selectedUserAttempts.length > 0 && (
              <section aria-labelledby="employee-attempts-title">
                <h3 id="employee-attempts-title" className="small-label">{t('mod.attempts.title')}</h3>
                <p className="mb-2 mt-1 text-[13px] text-ink-2">{t('mod.attempts.hint')}</p>
                <ul className="divide-y divide-line rounded-control border border-line text-sm">
                  {selectedUserAttempts.map((item) => (
                    <li key={item.survey.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
                      <div className="min-w-0">
                        <p className="font-medium">
                          {item.survey.is_active
                            ? item.survey.title
                            : t('mod.filter.switchedOff', { title: item.survey.title })}
                        </p>
                        <p className="mt-0.5 tabular-nums text-[13px] text-ink-2">
                          {t('mod.attempts.used', { used: item.used, limit: item.limit })}
                        </p>
                        {item.left === 0 && item.back_at && (
                          <p className="mt-0.5 tabular-nums text-[13px] text-bad">
                            {t('mod.attempts.backAt', { time: formatDateTime(item.back_at) })}
                          </p>
                        )}
                        {item.last_reset_at && (
                          <p className="mt-0.5 tabular-nums text-xs text-ink-3">
                            {t('mod.attempts.lastReset', {
                              time: formatDateTime(item.last_reset_at),
                              name: item.last_reset_by || '—',
                            })}
                          </p>
                        )}
                        {resetFailedFor === item.survey.id && (
                          <p className="field-error" role="alert">{t('mod.attempts.resetFailed')}</p>
                        )}
                      </div>
                      {!readOnly && item.used > 0 && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          disabled={resettingSurvey !== null}
                          aria-busy={resettingSurvey === item.survey.id}
                          onClick={() => resetAttempts(item.survey.id)}
                        >
                          {resettingSurvey === item.survey.id && <Spinner className="h-4 w-4" />}
                          {t('mod.attempts.reset')}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-labelledby="employee-history-title">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <h3 id="employee-history-title" className="small-label">{t('admin.testHistory')}</h3>
                {selectedUserHistory.length > 0 && (
                  <span className="tabular-nums text-xs text-ink-3">{selectedUserHistory.length}</span>
                )}
              </div>
              {selectedUserHistory.length === 0 ? (
                <p className="rounded-control border border-line px-4 py-4 text-sm text-ink-2">{t('mod.history.empty')}</p>
              ) : (
                <div className="overflow-x-auto rounded-control border border-line">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t('history.test')}</th>
                        <th className="hidden sm:table-cell">{t('history.date')}</th>
                        <th className="hidden !text-right sm:table-cell">{t('history.attempt')}</th>
                        <th className="!text-right">{t('session.scorePoints')}</th>
                        <th className="hidden sm:table-cell">{t('history.status')}</th>
                        <th><span className="sr-only">{t('profile.details')}</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedUserHistory.map((session, index) => {
                        const verdict = verdictOf(session);
                        const isCompleted = verdict != null;
                        const status = verdict
                          ? <span className={VERDICT_TAG[verdict]}>{t(`verdict.${verdict}`)}</span>
                          : <StatusBadge status={session.status || 'unknown'} />;
                        const title = session.survey?.title || t('session.testNumber', { number: index + 1 });
                        return (
                          <tr
                            key={session.id || index}
                            className={session.id ? 'cursor-pointer' : ''}
                            onClick={() => { if (session.id) navigate(`/session/${session.id}`); }}
                          >
                            <td>
                              {session.id ? (
                                <Link to={`/session/${session.id}`} onClick={(event) => event.stopPropagation()}
                                  className="font-medium hover:text-brand hover:underline">
                                  {title}
                                </Link>
                              ) : <span className="font-medium">{title}</span>}
                              {/* On phones the date and the status move under the title */}
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 sm:hidden">
                                {status}
                                <span className="text-xs tabular-nums text-ink-3">{formatDate(session.started_at)}</span>
                              </div>
                            </td>
                            <td className="hidden whitespace-nowrap tabular-nums text-ink-2 sm:table-cell">
                              {formatDate(session.started_at)}
                            </td>
                            <td className="hidden text-right tabular-nums text-ink-2 sm:table-cell">{session.attempt_number}</td>
                            <td className="whitespace-nowrap text-right tabular-nums">
                              {isCompleted ? (
                                <>
                                  <span className="text-[15px] font-medium">{session.score}</span>
                                  <span className="text-ink-3"> / {session.total_points ?? 100}</span>
                                </>
                              ) : <span className="text-ink-3">—</span>}
                            </td>
                            <td className="hidden sm:table-cell">{status}</td>
                            <td className="w-px pl-0 text-ink-3">
                              {session.id && <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        ) : (
          <EmptyBlock title={t('admin.noDetailsAvailable')} />
        )}
      </Modal>
    </Page>
  );
};

export default AdminEmployeesPage;
