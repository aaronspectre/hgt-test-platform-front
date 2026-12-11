import type { FC } from 'react';
import { useEffect, useId, useRef } from 'react';
import { animate, useReducedMotion } from 'motion/react';

/**
 * A score out of 100 on a pressure gauge, the instrument everyone on a gas site reads every day.
 * Drawn for the graphite instrument card (`.instrument`), so its colours are fixed.
 *
 * When it appears, the needle swings up from 0 on a spring, overshoots a little and settles on
 * the score, as a real needle does; the value arc fills along with it and the number counts up
 * (the number never shows more than the score). The thin outer band is red below the survey's
 * pass mark and green above it, and a white tick marks the pass mark itself.
 * With reduced motion everything is simply at the score.
 */

const CX = 150;
const CY = 140;
const R = 100; // value arc
const NEEDLE = 76; // short enough that it never crosses the number in the open bottom of the dial
const SWEEP = 240; // degrees, from -120 (score 0) to +120 (score 100)
const ARC_LENGTH = (R * SWEEP * Math.PI) / 180;

const angleOf = (value: number) => -SWEEP / 2 + (SWEEP * value) / 100;

/** Point at `radius` from the centre, `angle` degrees clockwise from straight up */
const at = (angle: number, radius: number) => {
  const rad = (angle * Math.PI) / 180;
  return { x: CX + radius * Math.sin(rad), y: CY - radius * Math.cos(rad) };
};

/** SVG arc from score `from` to score `to` at `radius` */
const arcPath = (from: number, to: number, radius: number) => {
  const start = at(angleOf(from), radius);
  const end = at(angleOf(to), radius);
  const large = ((to - from) * SWEEP) / 100 > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${large} 1 ${end.x} ${end.y}`;
};

interface GaugeProps {
  /** Score out of 100 */
  value: number;
  /** The survey's pass mark, if it has one */
  passMark?: number | null;
  /** Passed or not decides the colour of the number's caption; leave out when there is no verdict */
  passed?: boolean | null;
  /** Under the number, e.g. "100 balldan" */
  caption?: string;
  /** Seconds before the needle starts */
  delay?: number;
  className?: string;
  /** Read out instead of the drawing */
  label: string;
}

export const Gauge: FC<GaugeProps> = ({ value, passMark, passed, caption, delay = 0.25, className = '', label }) => {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const target = Math.max(0, Math.min(100, value));
  const needleRef = useRef<SVGGElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const draw = (v: number) => {
      const shown = Math.max(0, Math.min(100, v));
      needleRef.current?.setAttribute('transform', `rotate(${angleOf(shown)} ${CX} ${CY})`);
      const offset = String(ARC_LENGTH * (1 - shown / 100));
      arcRef.current?.setAttribute('stroke-dashoffset', offset);
      glowRef.current?.setAttribute('stroke-dashoffset', offset);
      if (numberRef.current) numberRef.current.textContent = String(Math.round(Math.min(v, target)));
    };
    if (reduce) {
      draw(target);
      return undefined;
    }
    draw(0);
    const controls = animate(0, target, {
      type: 'spring',
      stiffness: 42,
      damping: 9,
      mass: 1,
      restDelta: 0.01,
      delay,
      onUpdate: draw,
    });
    return () => controls.stop();
  }, [target, reduce, delay]);

  const mark = passMark != null && passMark > 0 && passMark < 100 ? passMark : null;
  const ticks = Array.from({ length: 21 }, (_, i) => i * 5);

  return (
    <div className={className}>
      <svg viewBox="0 0 300 216" className="block h-auto w-full" role="img" aria-label={label}>
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
          <radialGradient id={`${id}-hub`} cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#F3F4F6" />
            <stop offset="55%" stopColor="#9CA3AF" />
            <stop offset="100%" stopColor="#4B5563" />
          </radialGradient>
          <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* Bezel */}
        <circle cx={CX} cy={CY} r={128} fill="none" stroke="rgb(255 255 255 / 0.05)" strokeWidth="1" />

        {/* Ticks every 5, longer and labelled every 20 */}
        {ticks.map((t) => {
          const major = t % 10 === 0;
          const a = angleOf(t);
          const p1 = at(a, major ? 113 : 115);
          const p2 = at(a, 122);
          return (
            <line key={t} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
              stroke={major ? 'rgb(255 255 255 / 0.5)' : 'rgb(255 255 255 / 0.2)'}
              strokeWidth={major ? 2 : 1.25} strokeLinecap="round" />
          );
        })}
        {[0, 20, 40, 60, 80, 100].map((t) => {
          const p = at(angleOf(t), 137);
          return (
            <text key={t} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central"
              fontSize="10.5" fill="rgb(255 255 255 / 0.45)" className="tabular-nums">{t}</text>
          );
        })}

        {/* Outer band: red below the pass mark, green above */}
        {mark !== null ? (
          <>
            <path d={arcPath(0, mark, 107)} fill="none" stroke="#F87171" strokeOpacity="0.6" strokeWidth="3" />
            <path d={arcPath(mark, 100, 107)} fill="none" stroke="#4ADE80" strokeOpacity="0.6" strokeWidth="3" />
          </>
        ) : (
          <path d={arcPath(0, 100, 107)} fill="none" stroke="rgb(255 255 255 / 0.15)" strokeWidth="3" />
        )}

        {/* Track and value */}
        <path d={arcPath(0, 100, R)} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="11" strokeLinecap="round" />
        <path ref={glowRef} d={arcPath(0, 100, R)} fill="none" stroke={`url(#${id}-fill)`} strokeWidth="11"
          strokeLinecap="round" strokeDasharray={ARC_LENGTH} strokeDashoffset={ARC_LENGTH}
          filter={`url(#${id}-glow)`} opacity="0.7" />
        <path ref={arcRef} d={arcPath(0, 100, R)} fill="none" stroke={`url(#${id}-fill)`} strokeWidth="11"
          strokeLinecap="round" strokeDasharray={ARC_LENGTH} strokeDashoffset={ARC_LENGTH} />

        {/* The pass mark */}
        {mark !== null && (() => {
          const a = angleOf(mark);
          const p1 = at(a, 91);
          const p2 = at(a, 124);
          return <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />;
        })()}

        {/* Needle */}
        <g ref={needleRef} transform={`rotate(${angleOf(0)} ${CX} ${CY})`}>
          <path d={`M ${CX - 4.5} ${CY + 13} L ${CX - 1.4} ${CY - NEEDLE} L ${CX + 1.4} ${CY - NEEDLE} L ${CX + 4.5} ${CY + 13} Z`}
            fill="#F97316" />
          <path d={`M ${CX} ${CY + 13} L ${CX - 1.2} ${CY - NEEDLE + 2} L ${CX} ${CY - NEEDLE} Z`} fill="rgb(255 255 255 / 0.35)" />
        </g>
        <circle cx={CX} cy={CY} r="11" fill={`url(#${id}-hub)`} />
        <circle cx={CX} cy={CY} r="3.5" fill="#1B1E23" />
      </svg>

      {/* The number, in the open bottom of the dial: pulled up into it (margins count in widths) */}
      <div className="pointer-events-none relative -mt-[11%] flex flex-col items-center" aria-hidden="true">
        <span className="font-display text-[clamp(46px,7vw,62px)] font-bold leading-none tracking-[-0.01em] tabular-nums text-white">
          <span ref={numberRef}>{reduce ? target : 0}</span>
        </span>
        {caption && (
          <span className={`mt-1.5 text-[13px] font-medium ${passed == null ? 'text-white/55' : passed ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}>
            {caption}
          </span>
        )}
      </div>
    </div>
  );
};
