import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CameraIcon, DocumentCheckIcon, FaceSmileIcon } from "@heroicons/react/24/outline";
import { LanguageSelect } from "../components/LanguageSelect.tsx";
import { Brand, EASE_OUT, Logo, MotionRoot, ThemeToggle } from "../components/ui";
import { useI18n } from "../i18n";
import { allPhotos, visitPhoto } from "../photos";

// How long each training-ground photo stays on the sign-in picture
const PHOTO_MS = 6500;

/** Which photo is on: the next one every PHOTO_MS, starting with the photo of this visit. */
function usePhotoCycle() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(() => Math.max(0, allPhotos.indexOf(visitPhoto)));
  useEffect(() => {
    if (reduce) return undefined;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % allPhotos.length), PHOTO_MS);
    return () => window.clearInterval(timer);
  }, [reduce]);
  return index;
}

/**
 * Sign-in and registration. The form sits on the left; on the right, the company's training
 * ground: its photos follow one another, each slowly pushing in, under graphite, and in three
 * lines what a newcomer should know before the first test. On phones a short band of the same picture heads the form.
 */
export default function AuthLayout() {
  const { t } = useI18n();
  const index = usePhotoCycle();
  const photo = allPhotos[index];
  const facts = [
    { icon: CameraIcon, text: t('auth.sideFactCamera') },
    { icon: FaceSmileIcon, text: t('auth.sideFactFace') },
    { icon: DocumentCheckIcon, text: t('auth.sideFactResults') },
  ];

  return (
    <MotionRoot>
      <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[minmax(440px,560px)_1fr]">
        {/* Phones: a band of the picture with the brand and the settings */}
        <div className="relative isolate overflow-hidden bg-charcoal px-5 pb-16 pt-5 text-white lg:hidden">
          <img src={visitPhoto.src} alt="" aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full animate-settle object-cover" style={{ objectPosition: visitPhoto.position }} />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-charcoal-deep/70 via-charcoal-deep/60 to-charcoal-deep/90" />
          <div className="flex items-center justify-between gap-3">
            <Brand compact />
            <div className="flex items-center gap-1.5">
              <LanguageSelect tone="dark" />
              <ThemeToggle className="inline-flex h-8 w-8 items-center justify-center rounded-control text-white/75 hover:bg-white/10 hover:text-white" />
            </div>
          </div>
          <motion.p className="mt-10 max-w-[18ch] font-display text-[27px] font-bold leading-[1.1] tracking-[-0.01em]"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE_OUT }}>
            {t('auth.sideTitle')}
          </motion.p>
        </div>

        <div className="relative -mt-8 flex flex-col rounded-t-[24px] bg-surface px-5 py-6 sm:px-10 sm:py-8 lg:mt-0 lg:min-h-screen lg:rounded-none">
          <div className="hidden items-center justify-between gap-3 lg:flex">
            <Logo className="h-10 w-auto" />
            <div className="flex items-center gap-2">
              <LanguageSelect />
              <ThemeToggle />
            </div>
          </div>

          <main className="flex flex-1 items-center py-4 lg:py-10">
            <motion.div className="mx-auto w-full max-w-[400px]"
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}>
              <Outlet />
            </motion.div>
          </main>
        </div>

        <aside className="relative isolate hidden overflow-hidden bg-charcoal-deep text-white lg:flex lg:flex-col lg:justify-end">
          {/* The photos, one after another, each slowly pushing in */}
          <AnimatePresence initial={false}>
            <motion.img key={photo.src} src={photo.src} alt="" aria-hidden="true"
              className="absolute inset-0 -z-30 h-full w-full animate-drift object-cover"
              style={{ objectPosition: photo.position }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 1.6, ease: 'easeInOut' }} />
          </AnimatePresence>
          <div aria-hidden="true" className="absolute inset-0 -z-20"
            style={{
              background: 'linear-gradient(180deg, rgb(14 16 19 / 0.55) 0%, rgb(14 16 19 / 0.15) 32%, rgb(14 16 19 / 0.55) 62%, rgb(14 16 19 / 0.94) 100%), linear-gradient(90deg, rgb(14 16 19 / 0.55) 0%, rgb(14 16 19 / 0) 40%)',
            }} />

          {/* Which photo is on: one segment each, the current one filling */}
          <div className="absolute left-10 right-10 top-9 flex gap-1.5 xl:left-14 xl:right-14" aria-hidden="true">
            {allPhotos.map((p, i) => (
              <span key={p.src} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/20">
                {i < index && <span className="block h-full w-full bg-white/70" />}
                {i === index && (
                  <motion.span key={`run-${index}`} className="block h-full origin-left bg-white"
                    initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: PHOTO_MS / 1000, ease: 'linear' }} />
                )}
              </span>
            ))}
          </div>

          <div className="p-10 xl:p-14">
            <motion.h2 className="max-w-[15ch] font-display text-[46px] font-bold leading-[1.02] tracking-[-0.015em] xl:text-[58px]"
              initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.2 }}>
              {t('auth.sideTitle')}
            </motion.h2>
            <motion.ul className="mt-9 grid gap-3 xl:grid-cols-3"
              initial="hidden" animate="shown"
              variants={{ hidden: {}, shown: { transition: { staggerChildren: 0.09, delayChildren: 0.45 } } }}>
              {facts.map(({ icon: Icon, text }) => (
                <motion.li key={text}
                  variants={{ hidden: { opacity: 0, y: 14 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } } }}
                  className="flex items-start gap-3 rounded-[14px] border border-white/10 bg-white/[0.06] p-4 text-[14px] leading-snug text-white/85 backdrop-blur-md">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-flame/15 ring-1 ring-inset ring-flame/30">
                    <Icon className="h-5 w-5 text-[#FB923C]" aria-hidden="true" />
                  </span>
                  <span className="pt-0.5">{text}</span>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </aside>
      </div>
    </MotionRoot>
  );
}
