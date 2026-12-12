import type { FC } from 'react';
import { motion } from 'motion/react';
import { useI18n } from '../../i18n';
import type { QuizTopBranch, QuizTopPlayer } from '../../api/quiz';
import { EASE_OUT } from '../ui';

interface RankingProps {
  players: QuizTopPlayer[];
  /** On the projector, read from the back of a hall */
  large?: boolean;
}

/** The leading players: place, name and branch, points, with a bar that shows the distance between them. */
export const QuizRanking: FC<RankingProps> = ({ players, large = false }) => {
  const { t } = useI18n();
  if (players.length === 0) return <p className="py-3 text-ink-3">{t('quiz.nobodyYet')}</p>;
  const most = players[0].points;
  return (
    // Ten winners on the projector stand in two columns, to fit its height
    <ol className={!large ? 'space-y-3' : players.length > 5 ? 'grid gap-x-[2.5vw] gap-y-[2vh] xl:grid-flow-col xl:grid-cols-2 xl:grid-rows-5' : 'space-y-[1.6vh]'}>
      {players.map((player, index) => (
        // A person who moves up or down slides to the new place
        <motion.li key={`${player.name}-${player.branch}`} layout
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT, delay: index * 0.06 }}
          className={`grid items-center gap-x-4 ${large ? 'grid-cols-[2.2ch_minmax(0,1fr)_auto] text-[clamp(16px,1.5vw,28px)]' : 'grid-cols-[2ch_minmax(0,1fr)_auto]'}`}>
          <span className={`font-display font-semibold tabular-nums ${player.place === 1 ? 'text-brand' : 'text-ink-3'} ${large ? 'text-[1.5em]' : 'text-xl'}`}>
            {player.place}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold leading-tight">{player.name}</span>
            {player.branch && <span className={`block truncate text-ink-3 ${large ? 'text-[0.72em]' : 'text-[13px]'}`}>{player.branch}</span>}
          </span>
          <span className="font-display font-semibold tabular-nums">{player.points}</span>
          <span className="col-start-2 col-end-4 mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <motion.span className="block h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: `${(100 * player.points) / most}%` }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 + index * 0.06 }} />
          </span>
        </motion.li>
      ))}
    </ol>
  );
};

/** The branches by the average of their players. */
export const QuizBranches: FC<{ branches: QuizTopBranch[]; large?: boolean }> = ({ branches, large = false }) => {
  const { t } = useI18n();
  return (
    <div className={large ? 'text-[clamp(15px,1.25vw,24px)]' : ''}>
      <ol className={large ? 'space-y-[1.2vh]' : 'space-y-2.5'}>
        {branches.map((branch) => (
          <li key={branch.branch} className="flex items-baseline gap-4">
            <span className={`w-[2ch] shrink-0 font-display text-[1.25em] font-semibold tabular-nums ${branch.place === 1 ? 'text-brand' : 'text-ink-3'}`}>{branch.place}</span>
            <span className="min-w-0 flex-1">
              <span className="font-medium">{branch.branch}</span>{' '}
              <span className="whitespace-nowrap text-[0.8em] text-ink-3">{t('quiz.host.players', { n: branch.players })}</span>
            </span>
            <span className="font-display font-semibold tabular-nums">{branch.average}</span>
          </li>
        ))}
      </ol>
      <p className={`mt-3 text-ink-3 ${large ? 'text-[0.72em]' : 'text-[13px]'}`}>{t('quiz.branchesNote')}</p>
    </div>
  );
};
