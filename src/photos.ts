// Photos of the company's training ground: behind the pages (PageBackdrop), on the title band of the
// pages (Page hero) and on the sign-in picture, where they follow one another (the slideshow below).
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

/** The photo of this visit: picked once when the site opens; the slideshow starts from it */
export const visitPhoto = randomPhoto();

/** Every photo, in order: the slideshow shows them one after another */
export const allPhotos = ALL_PHOTOS;

export type Photo = (typeof ALL_PHOTOS)[number];

/** How long each photo stays on while the slideshow runs (the sign-in picture, the home page) */
export const PHOTO_MS = 6500;

// The slideshow. One count for the whole site of how many times the photo has changed, so the
// sign-in picture, the home page's title band and the backdrop behind the pages show the same
// photo, and a page opened next goes on with the photo that was on. It moves only while a page
// that runs it is open (`runSlideshow`); React reads it through `useSlidePhoto`.
const START = Math.max(0, ALL_PHOTOS.indexOf(visitPhoto));
let step = 0;
let runners = 0;
let timer: number | undefined;
const listeners = new Set<() => void>();

/** Asks the browser for a photo ahead, so it fades in already loaded */
const preload = (s: number) => {
  const image = new Image();
  image.src = photoAt(s).src;
};

export const slideStep = () => step;
export const photoIndexAt = (s: number) => (START + s) % ALL_PHOTOS.length;
export const photoAt = (s: number) => ALL_PHOTOS[photoIndexAt(s)];

export const subscribeSlides = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Starts the photos moving on and returns the function that stops them; callers share one timer */
export function runSlideshow(): () => void {
  runners += 1;
  if (runners === 1) {
    preload(step + 1);
    timer = window.setInterval(() => {
      // A tab in the background keeps its photo
      if (document.hidden) return;
      step += 1;
      preload(step + 1);
      listeners.forEach((listener) => listener());
    }, PHOTO_MS);
  }
  return () => {
    runners -= 1;
    if (runners === 0) window.clearInterval(timer);
  };
}

/** A photo that stays with one thing (a survey, by its id), so its card looks the same on every visit */
export const photoFor = (key: number) => ALL_PHOTOS[Math.abs(key) % ALL_PHOTOS.length];
