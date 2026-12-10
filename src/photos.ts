// Photos of the company's training ground, shown faded behind the pages (see PageBackdrop).
import yard from './assets/backgrounds/01.jpg';
import canopy from './assets/backgrounds/02.jpg';
import ground from './assets/backgrounds/03.jpg';
import inspector from './assets/backgrounds/04.jpg';
import crew from './assets/backgrounds/05.jpg';
import fitters from './assets/backgrounds/06.jpg';
import safetyBoard from './assets/backgrounds/07.jpg';
import pipes from './assets/backgrounds/08.jpg';

/** `position` is the CSS object-position that keeps the subject in view when the photo is cropped. */
export const PHOTOS = {
  yard: { src: yard, position: '50% 55%' },
  canopy: { src: canopy, position: '50% 60%' },
  ground: { src: ground, position: '50% 62%' },
  inspector: { src: inspector, position: '70% 30%' },
  crew: { src: crew, position: '50% 62%' },
  fitters: { src: fitters, position: '55% 45%' },
  safetyBoard: { src: safetyBoard, position: '60% 40%' },
  pipes: { src: pipes, position: '50% 70%' },
} as const;

const ALL_PHOTOS = Object.values(PHOTOS);

/** One of the photos, picked at random. */
export const randomPhoto = () => ALL_PHOTOS[Math.floor(Math.random() * ALL_PHOTOS.length)];
