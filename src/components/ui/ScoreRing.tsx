import type { FC } from 'react';
import { useEffect, useRef } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { EASE_OUT } from './easing';

/**
 * A score out of 100 as a ring chart, drawn like a figure in a report: a thin grey track, the
 * score as a solid arc (green when passed, red when failed, the accent before any verdict), a
 * short tick across the ring at the pass mark, and the number in the middle in the serif face.
 * When it appears, the arc draws from 0 to the score and the number counts up with it, easing
 * out over about a second. With reduced motion it is simply at the score. Follows the theme.
 */

const SIZE = 200;
const C = SIZE / 2;
const R = 82;
const STROKE = 12;
const CIRCUMFERENCE = 2 * Math.PI * R;

/** Point at `radius` from the centre, at `value` out of 100 clockwise from the top */
const at = (value: number, radius: number) => {
  const rad = (value / 100) * 2 * Math.PI;
  return { x: C + radius * Math.sin(rad), y: C - radius * Math.cos(rad) };
};

interface Props {
  value: number;
  passMark?: number | null;
  /** Colours the arc: green when passed, red when not, the accent when there is no verdict */
  passed?: boolean | null;
  /** Seconds before the arc starts drawing */
  delay?: number;
  /** What the chart says, for screen readers ("Score 83 out of 100") */
  label: string;
  className?: string;
}

export const ScoreRing: FC<Props> = ({ value, passMark, passed = null, delay = 0.25, label, className = '' }) => {
  const reduce = useReducedMotion();
  const arcRef = useRef<SVGCircleElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const target = Math.max(0, Math.min(100, value));

  useEffect(() => {
    const draw = (v: number) => {
      arcRef.current?.setAttribute('stroke-dashoffset', String(CIRCUMFERENCE * (1 - v / 100)));
      if (numberRef.current) numberRef.current.textContent = String(Math.round(v));
    };
    if (reduce) {
      draw(target);
      return undefined;
    }
    draw(0);
    const controls = animate(0, target, { duration: 1.1, ease: EASE_OUT, delay, onUpdate: draw });
    return () => controls.stop();
  }, [target, delay, reduce]);

  const arcColour = passed === null ? 'stroke-brand' : passed ? 'stroke-ok' : 'stroke-bad';
  const mark = passMark != null && passMark > 0 && passMark < 100 ? passMark : null;
  const tickFrom = mark != null ? at(mark, R - STROKE / 2 - 5) : null;
  const tickTo = mark != null ? at(mark, R + STROKE / 2 + 5) : null;

  return (
    <div className={`relative ${className}`} role="img" aria-label={label}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="block h-auto w-full" aria-hidden="true">
        <circle cx={C} cy={C} r={R} fill="none" strokeWidth={STROKE} className="stroke-line" />
        <circle ref={arcRef} cx={C} cy={C} r={R} fill="none" strokeWidth={STROKE} className={arcColour}
          strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - target / 100)}
          transform={`rotate(-90 ${C} ${C})`} />
        {tickFrom && tickTo && (
          <line x1={tickFrom.x} y1={tickFrom.y} x2={tickTo.x} y2={tickTo.y} strokeWidth={2.5} className="stroke-ink" />
        )}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span ref={numberRef} className="font-display text-[40px] font-semibold leading-none tabular-nums text-ink">
          {target}
        </span>
        <span className="mt-1 text-[13px] tabular-nums text-ink-3">/ 100</span>
      </div>
    </div>
  );
};
