import type { SkillState } from '../api/skills';

export const SKILL_TAG: Record<SkillState, string> = {
  covered: 'tag tag-ok',
  soon: 'tag tag-warn',
  below: 'tag tag-bad',
  expired: 'tag',
  untested: 'tag',
};

/** The same colours as a bar's fill and the dot that explains it */
export const SKILL_FILL: Record<SkillState, string> = {
  covered: 'bg-ok',
  soon: 'bg-amber',
  below: 'bg-bad',
  expired: 'bg-ink-3',
  untested: 'bg-line',
};
