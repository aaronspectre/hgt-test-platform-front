import type { FC } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownTrayIcon, MagnifyingGlassIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import {
  SKILL_STATES, fetchSkillsFile, useSkillPeople, useSkillsMap,
  type PersonSkill, type SkillCounts, type SkillGroup, type SkillName, type SkillPeopleFilter, type SkillState,
} from '../api/skills';
import { EmptyBlock, ErrorBlock, LoadingBlock, Meta, Modal, Notice, Page } from '../components/ui';
import { useDebounce } from '../hooks/useDebounce';
import { formatDate, localDayStamp } from '../utils/format';
import { saveBlob } from '../utils/saveBlob';
import { formatPoints } from '../utils/score';
import { SKILL_FILL, SKILL_TAG } from '../utils/skills';

type Field = 'branch' | 'position';

/** What was clicked: the people of one number on the map. */
interface Picked {
  title: string;
  skill?: SkillName;
  counts?: SkillCounts;
  people?: number;
  filter: SkillPeopleFilter;
}

/** More lines than this are folded: a company has many positions */
const LINES_SHOWN = 15;

/** Which share of the people has each skill, by branch and by position. Every number opens its people. */
const AdminSkillsPage: FC = () => {
  const { t } = useI18n();
  const map = useSkillsMap();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);

  const download = async () => {
    setDownloading(true);
    setDownloadFailed(false);
    try {
      saveBlob(await fetchSkillsFile(), `skills_${localDayStamp()}.xlsx`);
    } catch {
      setDownloadFailed(true);
    } finally {
      setDownloading(false);
    }
  };

  const pick = (skill: SkillName, group: SkillGroup, title: string, filter: SkillPeopleFilter) => setPicked({
    title: `${skill.name}. ${title}`,
    skill,
    counts: group.skills.find(({ id }) => id === skill.id),
    people: group.people,
    filter: { skill: skill.id, ...filter },
  });

  return (
    <Page title={t('skills.title')} subtitle={t('skills.lead')}
      actions={(
        <button type="button" className="btn btn-outline" onClick={download} disabled={downloading || !map.data}>
          <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
          {t('skills.download')}
        </button>
      )}>
      {downloadFailed && <Notice tone="bad" className="mb-6" onDismiss={() => setDownloadFailed(false)}>{t('skills.downloadFailed')}</Notice>}
      {map.isLoading ? <LoadingBlock />
        : !map.data ? <div className="panel"><ErrorBlock onRetry={() => map.refetch()} /></div>
        : map.data.everybody.people === 0 ? <div className="panel"><EmptyBlock title={t('skills.empty')} /></div>
        : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:auto-cols-fr md:grid-flow-col md:grid-cols-none">
              {map.data.skills.map((skill) => (
                <SkillCard key={skill.id} skill={skill} group={map.data.everybody}
                  onPick={(state) => pick(skill, map.data.everybody, t('skills.everybody'), { state })} />
              ))}
            </div>
            <GroupTable map={map.data} onPick={pick} />
            <RunningOut skills={map.data.skills}
              onAll={() => setPicked({ title: t('skills.soonTitle'), filter: { state: 'soon' } })} />
          </div>
        )}
      <PeopleDrawer picked={picked} skills={map.data?.skills ?? []} onClose={() => setPicked(null)} />
    </Page>
  );
};

/** One skill across the company: the share that has it, and where everybody stands. */
const SkillCard: FC<{ skill: SkillName; group: SkillGroup; onPick: (state: SkillState) => void }> = ({ skill, group, onPick }) => {
  const { t } = useI18n();
  const counts = group.skills.find(({ id }) => id === skill.id)!;
  const titleId = `skill-${skill.id}`;
  return (
    <section className="panel min-w-0 p-5" aria-labelledby={titleId}>
      <h2 id={titleId} className="panel-title">{skill.name}</h2>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
        <span className="font-display text-[40px] font-semibold leading-none tabular-nums">{counts.share}%</span>
        <span className="text-sm tabular-nums text-ink-2">{t('skills.haveIt', { n: counts.covered + counts.soon, people: group.people })}</span>
      </p>
      <div className="mt-4 flex h-2.5 gap-[2px] overflow-hidden rounded-full" aria-hidden="true">
        {SKILL_STATES.filter((state) => counts[state] > 0).map((state) => (
          <span key={state} className={SKILL_FILL[state]} style={{ flexGrow: counts[state], flexBasis: 0, minWidth: 3 }} />
        ))}
      </div>
      <ul className="-mx-2 mt-3">
        {SKILL_STATES.map((state) => (
          <li key={state}>
            <button type="button" disabled={counts[state] === 0} onClick={() => onPick(state)}
              className="flex w-full items-center gap-2.5 rounded-control px-2 py-1.5 text-left text-sm transition-colors enabled:hover:bg-sunken disabled:text-ink-3">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${SKILL_FILL[state]}`} aria-hidden="true" />
              <span className="flex-1">{t(`skills.state.${state}`)}</span>
              <span className="font-medium tabular-nums">{counts[state]}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

const GroupTable: FC<{
  map: { skills: SkillName[]; branches: SkillGroup[]; positions: SkillGroup[] };
  onPick: (skill: SkillName, group: SkillGroup, title: string, filter: SkillPeopleFilter) => void;
}> = ({ map, onPick }) => {
  const { t } = useI18n();
  const [field, setField] = useState<Field>('branch');
  const [all, setAll] = useState(false);
  const lines = field === 'branch' ? map.branches : map.positions;
  const shown = all ? lines : lines.slice(0, LINES_SHOWN);
  return (
    <section className="panel overflow-hidden" aria-label={t('skills.byGroup')}>
      <div className="panel-head">
        <div role="group" aria-label={t('skills.byGroup')} className="flex flex-wrap gap-1 rounded-control bg-sunken p-1">
          {(['branch', 'position'] as Field[]).map((value) => (
            <button key={value} type="button" aria-pressed={field === value} onClick={() => { setField(value); setAll(false); }}
              className={`h-8 rounded-[7px] px-3 text-sm font-medium transition-colors ${field === value ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink'}`}>
              {t(value === 'branch' ? 'skills.branches' : 'skills.positions')}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t(`skills.${field}`)}</th>
              <th className="!text-right">{t('skills.people')}</th>
              {map.skills.map((skill) => <th key={skill.id}>{skill.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {shown.map((group) => {
              const name = group.name || t(`skills.${field}Unknown`);
              return (
                <tr key={group.key}>
                  <td className={`min-w-[170px] ${group.name ? 'font-medium' : 'text-ink-3'}`}>{name}</td>
                  <td className="text-right tabular-nums">{group.people}</td>
                  {map.skills.map((skill) => {
                    const counts = group.skills.find(({ id }) => id === skill.id)!;
                    return (
                      <td key={skill.id} className="min-w-[150px] !py-1.5">
                        <button type="button" title={t('skills.showPeople', { skill: skill.name, group: name })}
                          onClick={() => onPick(skill, group, name, { [field]: group.key })}
                          className="-mx-2 w-full rounded-control px-2 py-2 text-left transition-colors hover:bg-line/60">
                          <span className="flex items-baseline justify-between gap-3 tabular-nums">
                            <span className="font-semibold">{counts.share}%</span>
                            <span className="text-[13px] text-ink-3">{counts.covered + counts.soon} / {group.people}</span>
                          </span>
                          <span className="mt-1.5 block h-1.5 rounded-full bg-line" aria-hidden="true">
                            <span className="block h-full rounded-full bg-ok" style={{ width: `${counts.share}%` }} />
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {shown.length < lines.length && (
        <div className="border-t border-line px-5 py-3.5">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setAll(true)}>{t('skills.showAllRows', { n: lines.length })}</button>
        </div>
      )}
    </section>
  );
};

/** The people whose skills run out first. */
const RunningOut: FC<{ skills: SkillName[]; onAll: () => void }> = ({ skills, onAll }) => {
  const { t } = useI18n();
  const people = useSkillPeople({ state: 'soon' });
  const first = people.data?.pages[0];
  return (
    <section className="panel overflow-hidden" aria-labelledby="running-out">
      <div className="panel-head">
        <h2 id="running-out" className="panel-title">{t('skills.soonTitle')}</h2>
        {!!first?.count && <span className="small-label tabular-nums">{t('skills.people')}: {first.count}</span>}
      </div>
      {people.isLoading ? <LoadingBlock />
        : !first ? <ErrorBlock onRetry={() => people.refetch()} />
        : first.count === 0 ? <p className="px-5 py-6 text-sm text-ink-2">{t('skills.soonNone')}</p>
        : (
          <ul className="divide-y divide-line">
            {first.results.slice(0, 8).map((person) => <PersonRow key={person.id} person={person} skills={skills} />)}
          </ul>
        )}
      {!!first && first.count > 8 && (
        <div className="border-t border-line px-5 py-3.5">
          <button type="button" className="btn btn-outline btn-sm" onClick={onAll}>{t('skills.showAllRows', { n: first.count })}</button>
        </div>
      )}
    </section>
  );
};

const PeopleDrawer: FC<{ picked: Picked | null; skills: SkillName[]; onClose: () => void }> = ({ picked, skills, onClose }) => {
  // The last one stays in the panel while it slides away
  const [last, setLast] = useState(picked);
  if (picked && picked !== last) setLast(picked);
  const shown = picked ?? last;
  return (
    <Modal isOpen={!!picked} onClose={onClose} title={shown?.title ?? ''} variant="drawer" size="lg">
      {shown && <People key={`${shown.title}-${shown.filter.state ?? ''}`} picked={shown} skills={skills} />}
    </Modal>
  );
};

const People: FC<{ picked: Picked; skills: SkillName[] }> = ({ picked, skills }) => {
  const { t } = useI18n();
  const { skill, counts } = picked;
  const [state, setState] = useState(picked.filter.state);
  const [search, setSearch] = useState('');
  const people = useSkillPeople({ ...picked.filter, state, search: useDebounce(search.trim(), 400) });
  const found = people.data?.pages.flatMap((page) => page.results) ?? [];
  return (
    <div className="space-y-4">
      {counts && (
        <div role="group" aria-label={t('skills.filterLabel')} className="flex flex-wrap gap-1.5">
          {[undefined, ...SKILL_STATES].map((value) => {
            const n = value ? counts[value] : picked.people;
            if (value && !n) return null;
            return (
              <button key={value ?? 'all'} type="button" aria-pressed={state === value} onClick={() => setState(value)}
                className={`h-8 rounded-full border px-3 text-[13px] font-medium tabular-nums transition-colors ${state === value ? 'border-ink bg-ink text-surface' : 'border-line-strong text-ink-2 hover:text-ink'}`}>
                {value ? t(`skills.state.${value}`) : t('skills.all')} {n}
              </button>
            );
          })}
        </div>
      )}
      <div className="relative">
        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
        <input type="search" className="input pl-10" aria-label={t('skills.searchName')} placeholder={t('skills.searchName')}
          value={search} onChange={(event) => setSearch(event.target.value)} />
      </div>
      {people.isLoading ? <LoadingBlock />
        : !people.data ? <ErrorBlock onRetry={() => people.refetch()} />
        : found.length === 0 ? <EmptyBlock title={t('skills.nobody')} />
        : (
          <ul className={`-mx-5 divide-y divide-line border-y border-line transition-opacity ${people.isPlaceholderData ? 'opacity-60' : ''}`}>
            {found.map((person) => <PersonRow key={person.id} person={person} skills={skills} skill={skill} />)}
          </ul>
        )}
      {people.hasNextPage && (
        <button type="button" className="btn btn-outline btn-sm" disabled={people.isFetchingNextPage} onClick={() => people.fetchNextPage()}>{t('skills.more')}</button>
      )}
    </div>
  );
};

/** A person and how it stands with `skill`; without one, the skills that run out soon. */
const PersonRow: FC<{
  person: { id: number; name: string; branch: string; position: string; skills: PersonSkill[] };
  skills: SkillName[];
  skill?: SkillName;
}> = ({ person, skills, skill }) => {
  const { t } = useI18n();
  const one = skill && person.skills.find(({ id }) => id === skill.id);
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-5 py-3.5">
      <div className="min-w-[180px] flex-1">
        <Link to={`/admin/employees?user=${person.id}`} className="font-medium leading-snug hover:text-brand">{person.name}</Link>
        {(person.branch || person.position) && (
          <div className="mt-0.5 text-[13px] text-ink-3"><Meta parts={[person.branch, person.position]} /></div>
        )}
      </div>
      {one ? (
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <span className={SKILL_TAG[one.state]}>{t(`skills.state.${one.state}`)}</span>
          <SkillFacts skill={one} />
        </div>
      ) : (
        <ul className="space-y-0.5 text-sm tabular-nums sm:text-right">
          {person.skills.filter(({ state }) => state === 'soon').map((item) => (
            <li key={item.id}>
              <Meta parts={[skills.find(({ id }) => id === item.id)?.name, t('skills.until', { date: formatDate(item.valid_until) })]} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};

const SkillFacts: FC<{ skill: PersonSkill }> = ({ skill }) => {
  const { t } = useI18n();
  if (skill.points_earned === null || skill.points_total === null) return null;
  return (
    <div className="text-[13px] tabular-nums text-ink-2">
      <Meta parts={[
        t('skills.points', { earned: formatPoints(skill.points_earned), total: formatPoints(skill.points_total) }),
        skill.valid_until && t(skill.state === 'expired' ? 'skills.ranOut' : 'skills.until', { date: formatDate(skill.valid_until) }),
      ]} />
    </div>
  );
};

export default AdminSkillsPage;
