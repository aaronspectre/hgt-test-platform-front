import { useState } from "react";
import { Outlet } from "react-router-dom";
import { LanguageSelect } from "../components/LanguageSelect.tsx";
import { ThemeToggle } from "../components/ui";
import { useI18n } from "../i18n";
import { randomPhoto } from "../photos";

export default function AuthLayout() {
  const { t } = useI18n();
  const [photo] = useState(randomPhoto);
  const facts = [t('auth.sideFactCamera'), t('auth.sideFactFace'), t('auth.sideFactResults')];

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(440px,540px)_1fr]">
      <div className="flex min-h-screen flex-col bg-surface px-5 py-5 sm:px-10 sm:py-7">
        <div className="flex items-center justify-between gap-3">
          <span className="logo-plate px-2 py-1.5">
            <img src="/logo-lpg-trade.png" className="h-9 w-auto sm:h-11" alt="LPG-Trade" />
          </span>
          <div className="flex items-center gap-1.5">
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

      {/* Training-ground photo with what a newcomer should know before signing in */}
      <aside className="relative isolate hidden border-l-[3px] border-flame bg-navy text-white lg:block">
        <img src={photo.src} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/30 via-navy/55 to-navy/95" />
        <div className="absolute inset-x-0 bottom-0 max-w-[640px] p-10 xl:p-14">
          <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.01em] xl:text-[32px]">{t('auth.sideTitle')}</h2>
          <ul className="mt-5 space-y-2.5 text-[15px] text-white/85">
            {facts.map((fact) => (
              <li key={fact} className="flex items-start gap-3">
                <span className="mt-[7px] h-2 w-2 shrink-0 bg-flame" aria-hidden="true" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
