import type { Transition } from 'motion/react';

export const microReboundPreset = {
  type: 'spring',
  stiffness: 300,
  damping: 24,
} satisfies Transition;
