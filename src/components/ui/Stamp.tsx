import type { FC } from 'react';
import { motion } from 'motion/react';

/**
 * The verdict as an inspector's stamp: pressed onto the instrument card once the gauge's needle
 * has settled (`delay`), coming down large and slightly turned and landing at a slant.
 * Fixed colours: it sits on graphite in both themes.
 */
export const Stamp: FC<{ passed: boolean; text: string; delay?: number; className?: string }> = ({
  passed, text, delay = 1.4, className = '',
}) => (
  <motion.span
    className={`pointer-events-none inline-flex select-none items-center rounded-[10px] border-[2.5px] px-3 py-1 font-display text-[17px] font-bold leading-none ${passed
      ? 'border-[#4ADE80] text-[#4ADE80]'
      : 'border-[#F87171] text-[#F87171]'} ${className}`}
    style={{ boxShadow: `inset 0 0 0 1.5px ${passed ? 'rgb(74 222 128 / 0.35)' : 'rgb(248 113 113 / 0.35)'}` }}
    initial={{ opacity: 0, scale: 2.2, rotate: -22 }}
    animate={{ opacity: 1, scale: 1, rotate: -7 }}
    transition={{ delay, type: 'spring', stiffness: 520, damping: 22, mass: 0.9 }}
  >
    {text}
  </motion.span>
);
