import { type ComponentType, type FC, type SVGProps, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import {
  ArrowRightStartOnRectangleIcon,
  Bars3Icon,
  BookOpenIcon,
  ChartBarSquareIcon,
  ClipboardDocumentCheckIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  UserPlusIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useI18n } from "../i18n";
import { logout } from "../api/auth";
import { useUsersMeRetrieve } from "../api/generated/respondentWebAPI";
import { LanguageSelect } from "./LanguageSelect.tsx";
import { CandidateAccessLeft } from "./CandidateAccessLeft";
import { SettingsModal } from "./SettingsModal";
import { Avatar, Logo, ThemeToggle } from "./ui";
import { positionOf } from "../utils/user";

type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  isActive: (path: string) => boolean;
};

/** The flame of the logo with the company name set in white: the full logo has navy lettering. */
const Brand: FC<{ appName: string }> = ({ appName }) => (
  <span className="flex items-center gap-2.5">
    <img src="/favicon-lpg-trade.png" alt="" className="h-9 w-9" />
    <span className="leading-tight">
      <span className="block text-[17px] font-bold tracking-[-0.01em] text-white">LPG-Trade</span>
      <span className="block text-xs text-white/60">{appName}</span>
    </span>
  </span>
);

/** Everything in the charcoal column: brand, the two link groups, then language, theme and the person. */
const NavColumn: FC<{ onNavigate?: () => void; onOpenProfile: () => void }> = ({ onNavigate, onOpenProfile }) => {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const { data: user } = useUsersMeRetrieve();
  const position = positionOf(user, lang);

  const items: NavItem[] = [
    { to: '/', label: t('nav.results'), icon: ChartBarSquareIcon, isActive: (p) => p === '/' || p === '/myprofile' || p.startsWith('/session/') },
    { to: '/surveys/select', label: t('nav.tests'), icon: ClipboardDocumentCheckIcon, isActive: (p) => p.startsWith('/surveys') },
    { to: '/guides', label: t('nav.guides'), icon: BookOpenIcon, isActive: (p) => p.startsWith('/guides') },
    { to: '/rules', label: t('nav.rules'), icon: ShieldCheckIcon, isActive: (p) => p.startsWith('/rules') },
  ];
  // A read-only moderator sees the employees but cannot make candidates
  const readOnly = !!user?.is_readonly;
  const moderatorItems: NavItem[] = user?.is_moderator ? [
    { to: '/admin/employees', label: t('nav.employees'), icon: UserGroupIcon, isActive: (p) => p.startsWith('/admin/employees') || p.startsWith('/admin/sessions') },
    ...(readOnly ? [] : [
      { to: '/admin/create-candidate', label: t('nav.newCandidate'), icon: UserPlusIcon, isActive: (p: string) => p.startsWith('/admin/create-candidate') },
    ]),
  ] : [];

  const renderLink = (item: NavItem) => {
    const active = item.isActive(pathname);
    const Icon = item.icon;
    return (
      <li key={item.to}>
        <Link
          to={item.to}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={`group flex h-10 items-center gap-3 rounded-control px-3 text-[15px] font-medium transition-colors ${active
            ? 'bg-white text-charcoal'
            : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
        >
          <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-[#EA580C]' : 'text-white/55 group-hover:text-white/80'}`} aria-hidden="true" />
          {item.label}
        </Link>
      </li>
    );
  };

  return (
    <div className="flex h-full flex-col bg-charcoal text-white">
      <div className="px-5 pb-6 pt-6">
        <Link to="/" onClick={onNavigate} className="inline-block rounded-control">
          <Brand appName={t('shell.appName')} />
        </Link>
      </div>

      <nav aria-label={t('nav.main')} className="flex-1 overflow-y-auto px-3">
        <ul className="space-y-1">{items.map(renderLink)}</ul>
        {moderatorItems.length > 0 && (
          <>
            <p className="mb-2 mt-7 flex items-center gap-2 px-3 text-[13px] font-medium text-white/45">
              {t('shell.moderation')}
              {readOnly && (
                <span className="rounded-full border border-white/25 px-2 py-px text-[11px] text-white/70" title={t('mod.readOnlyHint')}>
                  {t('mod.readOnly')}
                </span>
              )}
            </p>
            <ul className="space-y-1">{moderatorItems.map(renderLink)}</ul>
          </>
        )}
      </nav>

      <div className="space-y-3 px-3 pb-4 pt-4">
        <CandidateAccessLeft />
        <div className="flex items-center gap-2 px-1">
          <LanguageSelect tone="dark" className="flex-1" />
          <ThemeToggle className="inline-flex h-8 w-8 items-center justify-center rounded-control text-white/70 hover:bg-white/10 hover:text-white" />
        </div>

        <div className="flex items-center gap-1 rounded-panel bg-white/[0.06] p-1.5">
          <button type="button" onClick={onOpenProfile}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-control p-1.5 text-left hover:bg-white/10">
            <Avatar name={user?.name} />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">{user?.name || '—'}</span>
              <span className="block truncate text-xs text-white/55">{position || t('header.myProfile')}</span>
            </span>
          </button>
          <button type="button" onClick={() => logout()} title={t('logout')} aria-label={t('logout')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-white/60 hover:bg-white/10 hover:text-white">
            <ArrowRightStartOnRectangleIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * App navigation. On wide screens a fixed charcoal column on the left; below that a white bar with the
 * logo and a button that slides the same column in. While a test is being taken there is nowhere else
 * to go until it ends, so there is no navigation at all.
 */
export default function Header() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isTakingTest = pathname === '/test';

  // A route change from anywhere (a button on the page, the back key) closes the phone menu
  useEffect(() => { setIsMenuOpen(false); }, [pathname]);

  // The test screen has its own bar (ExamBar) with the logo, the time left and the finish button
  if (isTakingTest) return null;

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-sidebar lg:block">
        <NavColumn onOpenProfile={() => setIsProfileOpen(true)} />
      </aside>

      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="shrink-0 rounded-control">
            <Logo className="h-8 w-auto" />
          </Link>
          <span className="ml-auto min-w-0"><CandidateAccessLeft compact /></span>
          <button type="button" onClick={() => setIsMenuOpen(true)} aria-label={t('shell.openMenu')}
            className="btn btn-ghost btn-icon">
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </header>

      <Dialog open={isMenuOpen} onClose={setIsMenuOpen} className="relative z-50 lg:hidden">
        <DialogBackdrop transition
          className="fixed inset-0 bg-charcoal-deep/60 transition-opacity duration-200 data-[closed]:opacity-0" />
        <DialogPanel transition
          className="fixed inset-y-0 left-0 w-[min(88vw,320px)] shadow-pop transition-transform duration-200 ease-out data-[closed]:-translate-x-full motion-reduce:transition-none">
          <button type="button" onClick={() => setIsMenuOpen(false)} aria-label={t('shell.closeMenu')}
            className="absolute right-3 top-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-control text-white/70 hover:bg-white/10 hover:text-white">
            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
          </button>
          <NavColumn onNavigate={() => setIsMenuOpen(false)}
            onOpenProfile={() => { setIsMenuOpen(false); setIsProfileOpen(true); }} />
        </DialogPanel>
      </Dialog>

      <SettingsModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
}
