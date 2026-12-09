import { Outlet } from "react-router-dom";
import { CameraIcon, DocumentCheckIcon, FaceSmileIcon } from "@heroicons/react/24/outline";
import { LanguageSelect } from "../components/LanguageSelect.tsx";
import { ThemeToggle } from "../components/ui";
import { useI18n } from "../i18n";

/**
 * Sign-in and registration. The form sits on the left; the navy column on the right says in three lines
 * what a newcomer should know before the first test, under the flame of the logo.
 */
export default function AuthLayout() {
  const { t } = useI18n();
  const facts = [
    { icon: CameraIcon, text: t('auth.sideFactCamera') },
    { icon: FaceSmileIcon, text: t('auth.sideFactFace') },
    { icon: DocumentCheckIcon, text: t('auth.sideFactResults') },
  ];

  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[minmax(460px,1fr)_minmax(420px,560px)]">
      <div className="flex min-h-screen flex-col px-5 py-5 sm:px-10 sm:py-7">
        <div className="flex items-center justify-between gap-3">
          <img src="/logo-lpg-trade.png" className="h-9 w-auto sm:h-10" alt="LPG-Trade" />
          <div className="flex items-center gap-2">
            <LanguageSelect />
            <ThemeToggle />
          </div>
        </div>

        <main className="flex flex-1 items-center py-10">
          <div className="mx-auto w-full max-w-[400px]">
            <Outlet />
          </div>
        </main>
      </div>

      <aside className="relative isolate hidden overflow-hidden bg-navy text-white lg:flex lg:flex-col lg:justify-end">
        {/* The logo's flame, large and cropped by the edge of the column */}
        <img src="/favicon-lpg-trade.png" alt=""
          className="pointer-events-none absolute -right-28 -top-16 -z-10 h-[560px] w-[560px] opacity-[0.12]" />
        <div className="p-10 xl:p-14">
          <h2 className="max-w-[16ch] text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] xl:text-[36px]">
            {t('auth.sideTitle')}
          </h2>
          <ul className="mt-8 space-y-4">
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3.5 text-[15px] text-white/85">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-white/10">
                  <Icon className="h-5 w-5 text-[#00B0F8]" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
