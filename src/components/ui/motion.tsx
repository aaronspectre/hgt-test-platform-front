import type { FC, ReactNode } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { EASE_OUT, riseVariants } from './easing';

/**
 * Motion for the whole app (the `motion` library). Every layout wraps its pages in `MotionRoot`,
 * so a person who asked their system for less motion gets none: things appear in place.
 * The rule for using it: motion shows what changed or where something came from (a page
 * arriving, a choice being made, a needle reaching the score); nothing moves for decoration
 * while someone is reading or answering.
 */
export const MotionRoot: FC<{ children: ReactNode }> = ({ children }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
);

/** One element rising into place, after `delay` seconds */
export const Rise: FC<{ children: ReactNode; delay?: number; className?: string; as?: 'div' | 'section' | 'li' | 'aside' }> = ({
  children, delay = 0, className, as = 'div',
}) => {
  const Tag = motion[as];
  return (
    <Tag className={className} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE_OUT, delay }}>
      {children}
    </Tag>
  );
};

/** A list whose items (`StaggerItem`) arrive one after another, `step` seconds apart */
export const Stagger: FC<{ children: ReactNode; className?: string; delay?: number; step?: number; as?: 'div' | 'ul' | 'ol' }> = ({
  children, className, delay = 0, step = 0.05, as = 'div',
}) => {
  const Tag = motion[as];
  return (
    <Tag className={className} initial="hidden" animate="shown"
      variants={{ hidden: {}, shown: { transition: { staggerChildren: step, delayChildren: delay } } }}>
      {children}
    </Tag>
  );
};

export const StaggerItem: FC<{ children: ReactNode; className?: string; as?: 'div' | 'li' }> = ({ children, className, as = 'div' }) => {
  const Tag = motion[as];
  return <Tag className={className} variants={riseVariants}>{children}</Tag>;
};
