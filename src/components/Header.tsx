import { type ComponentType, type FC, type SVGProps, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import { motion } from "motion/react";
import {
  AcademicCapIcon,
  ArrowRightStartOnRectangleIcon,
  Bars3Icon,
  BookOpenIcon,
  ChartBarSquareIcon,
  ChatBubbleBottomCenterTextIcon,
  DocumentArrowUpIcon,
  HandThumbUpIcon,
  InboxArrowDownIcon,
  TrophyIcon,
  ClipboardDocumentCheckIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  UserPlusIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useI18n } from "../i18n";
import { logout } from "../api/auth";
import { useUsersMeRetrieve } from "../api/generated/respondentWebAPI";
import { useNewFeedback } from "../api/feedback";
import { useNewApplications } from "../api/hiring";
import { LanguageSelect } from "./LanguageSelect.tsx";
import { CandidateAccessLeft } from "./CandidateAccessLeft";
import { SettingsModal } from "./SettingsModal";
import { Avatar, Brand, ThemeToggle } from "./ui";
import { positionOf } from "../utils/user";

type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  isActive: (path: string) => boolean;
  /** Waiting for somebody: shown as a number when there is any */
  count?: number;
  /** The number in words, for screen readers */
  countKey?: string;
};

/**
 * Everything in the graphite column: brand, the two link groups, then language, theme and the person.
 * The current page's link is lit, with a flame-orange bar at its edge; when the page changes,
 * the light slides over to the new link (`where` keeps the desktop column and the phone menu apart).
 */
const NavColumn: FC<{ onNavigate?: () => void; onOpenProfile: () => void; where: 'side' | 'menu' }> = ({ onNavigate, onOpenProfile, where }) => {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const { data: user } = useUsersMeRetrieve();
  const position = positionOf(user, lang);

  const items: NavItem[] = [
    { to: '/', label: t('nav.results'), icon: ChartBarSquareIcon, isActive: (p) => p === '/' || p === '/myprofile' || p.startsWith('/session/') },
    { to: '/surveys/select', label: t('nav.tests'), icon: ClipboardDocumentCheckIcon, isActive: (p) => p.startsWith('/surveys') },
    { to: '/guides', label: t('nav.guides'), icon: BookOpenIcon, isActive: (p) => p.startsWith('/guides') },
    { to: '/rules', label: t('nav.rules'), icon: ShieldCheckIcon, isActive: (p) => p.startsWith('/rules') },
    { to: '/feedback', label: t('nav.feedback'), icon: HandThumbUpIcon, isActive: (p) => p.startsWith('/feedback') },
  ];
  // A read-only moderator sees the employees but cannot make candidates
  const readOnly = !!user?.is_readonly;
  const isRecruiter = !!user?.is_moderator && !!user.is_recruiter;
  const newApplications = useNewApplications(isRecruiter);
  const newFeedback = useNewFeedback(!!user?.is_moderator);
  const moderatorItems: NavItem[] = user?.is_moderator ? [
    { to: '/admin/employees', label: t('nav.employees'), icon: UserGroupIcon, isActive: (p) => p.startsWith('/admin/employees') || p.startsWith('/admin/sessions') },
    ...(readOnly ? [] : [
      { to: '/admin/create-candidate', label: t('nav.newCandidate'), icon: UserPlusIcon, isActive: (p: string) => p.startsWith('/admin/create-candidate') },
      { to: '/admin/candidate-import', label: t('nav.candidateImport'), icon: DocumentArrowUpIcon, isActive: (p: string) => p.startsWith('/admin/candidate-import') },
    ]),
    ...(isRecruiter ? [
      { to: '/admin/applications', label: t('nav.applications'), icon: InboxArrowDownIcon, isActive: (p: string) => p.startsWith('/admin/applications'), count: newApplications.data?.new, countKey: 'hiring.newCount' },
    ] : []),
    { to: '/admin/skills', label: t('nav.skills'), icon: AcademicCapIcon, isActive: (p) => p.startsWith('/admin/skills') },
    { to: '/admin/quiz', label: t('nav.quiz'), icon: TrophyIcon, isActive: (p) => p.startsWith('/admin/quiz') },
    { to: '/admin/polls', label: t('nav.polls'), icon: ChatBubbleBottomCenterTextIcon, isActive: (p) => p.startsWith('/admin/polls') },
    { to: '/admin/feedback', label: t('nav.reviews'), icon: HandThumbUpIcon, isActive: (p) => p.startsWith('/admin/feedback'), count: newFeedback.data?.new, countKey: 'feedback.newCount' },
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
          className={`group relative flex h-11 items-center gap-3 rounded-control px-3.5 text-[15px] font-medium transition-colors ${active
            ? 'text-white'
            : 'text-white/60 hover:bg-white/[0.05] hover:text-white'}`}
        >
          {active && (
            <motion.span layoutId={`nav-light-${where}`} aria-hidden="true"
              className="absolute inset-0 rounded-control bg-gradient-to-r from-white/[0.13] to-white/[0.04] ring-1 ring-inset ring-white/[0.08]"
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
              <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-flame shadow-[0_0_12px_2px_rgb(249_115_22/0.6)]" />
            </motion.span>
          )}
          <Icon className={`relative h-5 w-5 shrink-0 transition-colors ${active ? 'text-[#FB923C]' : 'text-white/40 group-hover:text-white/75'}`} aria-hidden="true" />
          <span className="relative">{item.label}</span>
          {!!item.count && (
            <span className="relative ml-auto min-w-[22px] rounded-full bg-flame px-1.5 text-center text-xs font-semibold leading-[22px] tabular-nums text-flame-ink"
              aria-label={item.countKey && t(item.countKey, { n: item.count })}>{item.count}</span>
          )}
        </Link>
      </li>
    );
  };

  return (
    <div className="relative isolate flex h-full flex-col overflow-hidden bg-charcoal text-white">
      {/* The flame's warmth in the corner, and a cold edge on the right */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 -z-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgb(249_115_22/0.22),transparent_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-px bg-gradient-to-b from-white/[0.12] via-white/[0.04] to-transparent" />
      <div className="px-5 pb-7 pt-6">
        <Link to="/" onClick={onNavigate} className="inline-block rounded-control">
          <Brand tone="graphite" />
        </Link>
      </div>

      <nav aria-label={t('nav.main')} className="flex-1 overflow-y-auto px-3">
        <ul className="space-y-1">{items.map(renderLink)}</ul>
        {moderatorItems.length > 0 && (
          <>
            <p className="mb-2 mt-8 flex items-center gap-2 px-3.5 text-[13px] font-medium text-white/40">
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

        <div className="flex items-center gap-1 rounded-[14px] bg-white/[0.05] p-1.5 ring-1 ring-inset ring-white/[0.06]">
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
 * App navigation. On wide screens a fixed graphite column on the left; below that a graphite bar with the
 * flame and a button that slides the same column in. While a test is being taken there is nowhere else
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
        <NavColumn where="side" onOpenProfile={() => setIsProfileOpen(true)} />
      </aside>

      {/* Phones: a top bar in the page's colours (light in the light theme) */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="min-w-0 rounded-control">
            <Brand compact />
          </Link>
          <span className="ml-auto shrink-0"><CandidateAccessLeft compact /></span>
          <button type="button" onClick={() => setIsMenuOpen(true)} aria-label={t('shell.openMenu')}
            className="btn btn-ghost btn-icon shrink-0">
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
          <NavColumn where="menu" onNavigate={() => setIsMenuOpen(false)}
            onOpenProfile={() => { setIsMenuOpen(false); setIsProfileOpen(true); }} />
        </DialogPanel>
      </Dialog>

      <SettingsModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
}
