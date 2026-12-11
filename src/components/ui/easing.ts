import type { Transition, Variants } from 'motion/react';

/** The house curve: quick start, long soft landing */
export const EASE_OUT: Transition['ease'] = [0.16, 1, 0.3, 1];

/** Rises a little and fades in; children of a `Stagger` take their turn */
export const riseVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
};
