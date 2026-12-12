import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';
import { useI18n } from '../i18n';

// The skills map (apps/surveys/skills.py in the backend). A skill is a question category; it is
// worked out from the stored test results, and the server names it in the site's language.

export type SkillState = 'covered' | 'soon' | 'below' | 'expired' | 'untested';
/** From the best to the worst, as every list and bar shows them */
export const SKILL_STATES: SkillState[] = ['covered', 'soon', 'below', 'expired', 'untested'];

export interface SkillName {
  id: number;
  name: string;
}

export interface SkillCounts extends Record<SkillState, number> {
  id: number;
  /** Percent of the people who have the skill (covered or running out soon), rounded down */
  share: number;
}

export interface SkillGroup {
  /** For the filter; '' is the people whose branch (position) is not known */
  key: string;
  name: string;
  people: number;
  skills: SkillCounts[];
}

export interface SkillsMap {
  skills: SkillName[];
  everybody: SkillGroup;
  branches: SkillGroup[];
  positions: SkillGroup[];
}

export interface PersonSkill {
  id: number;
  state: SkillState;
  percentage: number | null;
  points_earned: number | null;
  points_total: number | null;
  pass_mark: number | null;
  /** The last day; only when the mark was reached */
  valid_until: string | null;
}

export interface SkillPerson {
  id: number;
  name: string;
  branch: string;
  position: string;
  skills: PersonSkill[];
}

export interface MySkill extends PersonSkill {
  name: string;
  session_id: string | null;
  /** The test to take for it; null when it is covered or no test asks about it */
  test: { id: number; title: string } | null;
}

export interface SkillPeopleFilter {
  skill?: number;
  state?: SkillState;
  branch?: string;
  position?: string;
  search?: string;
}

interface PeoplePage {
  count: number;
  next: string | null;
  results: SkillPerson[];
}

const MAP_KEY = '/api/moderator/skills/';
const MINE_KEY = '/api/skills/';

export function useSkillsMap() {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [MAP_KEY, lang],
    queryFn: () => customInstance<SkillsMap>({ method: 'GET', url: MAP_KEY }),
  });
}

/** 50 people at a time; with state "soon" the first to run out come first. */
export function useSkillPeople(filter: SkillPeopleFilter | null) {
  return useInfiniteQuery({
    queryKey: [MAP_KEY, 'people', filter],
    queryFn: ({ pageParam }) => customInstance<PeoplePage>({
      method: 'GET', url: `${MAP_KEY}people/`, params: { ...filter, search: filter?.search || undefined, page: pageParam },
    }),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (last.next ? pages.length + 1 : undefined),
    enabled: !!filter,
    placeholderData: keepPreviousData,
  });
}

export const fetchSkillsFile = () =>
  customInstance<Blob>({ method: 'GET', url: `${MAP_KEY}export/`, responseType: 'blob' });

/** The signed-in employee's own skills; empty for a candidate. */
export function useMySkills() {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [MINE_KEY, lang],
    queryFn: () => customInstance<MySkill[]>({ method: 'GET', url: MINE_KEY }),
  });
}
