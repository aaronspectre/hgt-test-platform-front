import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useMySkills, type MySkill } from '../api/skills';
import { formatDate } from '../utils/format';
import { formatPoints } from '../utils/score';
import { SKILL_TAG } from '../utils/skills';
import { Meta } from './ui';

/**
 * The employee's skills on the home page: how each went, until when it counts, and the test to
 * take when one is missing. Shows nothing until there is something to say (no test asks about
 * any skill and none was taken), and nothing for a candidate.
 */
export const MySkills: FC = () => {
  const { t } = useI18n();
  const skills = useMySkills();
  if (!skills.data?.some((skill) => skill.state !== 'untested' || skill.test)) return null;

  return (
    <section className="panel mb-6 overflow-hidden" aria-labelledby="my-skills">
      <div className="panel-head">
        <h2 id="my-skills" className="panel-title">{t('skills.mine')}</h2>
      </div>
      <ul className="divide-y divide-line md:grid md:auto-cols-fr md:grid-flow-col md:divide-x md:divide-y-0">
        {skills.data.map((skill) => (
          <li key={skill.id} className="min-w-0 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <h3 className="font-medium">{skill.name}</h3>
              <span className={SKILL_TAG[skill.state]}>{t(`skills.state.${skill.state}`)}</span>
            </div>
            <Detail skill={skill} />
            {skill.test ? (
              <Link to="/surveys/select" className="link mt-2 inline-block text-sm leading-snug">{t('skills.take', { test: skill.test.title })}</Link>
            ) : skill.state !== 'covered' && (
              <p className="mt-2 text-sm text-ink-3">{t('skills.noTest')}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

const Detail: FC<{ skill: MySkill }> = ({ skill }) => {
  const { t } = useI18n();
  if (skill.points_earned === null || skill.points_total === null) return null;
  return (
    <div className="mt-1.5 text-[13px] tabular-nums text-ink-2">
      <Meta parts={[
        t('skills.points', { earned: formatPoints(skill.points_earned), total: formatPoints(skill.points_total) }),
        skill.valid_until && t(skill.state === 'expired' ? 'skills.ranOut' : 'skills.until', { date: formatDate(skill.valid_until) }),
      ]} />
    </div>
  );
};
