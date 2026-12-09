import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { ArrowRightStartOnRectangleIcon, UserIcon } from "@heroicons/react/24/outline";
import { useI18n } from "../i18n";
import { logout } from "../api/auth";
import { useUsersMeRetrieve } from "../api/generated/respondentWebAPI";
import { LanguageSelect } from "./LanguageSelect.tsx";
import { SettingsModal } from "./SettingsModal";
import { Avatar, ThemeToggle } from "./ui";
import { positionOf } from "../utils/user";

type NavItem = { to: string; label: string; isActive: (path: string) => boolean; };

export default function Header() {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { data: userData } = useUsersMeRetrieve();

  // While a test is being taken the navigation is put away: there is nowhere else to go until it ends
  const isTakingTest = pathname === '/test';
  const position = positionOf(userData, lang);

  const items: NavItem[] = [
    { to: '/', label: t('nav.results'), isActive: (p) => p === '/' || p === '/myprofile' || p.startsWith('/session/') },
    { to: '/surveys/select', label: t('nav.tests'), isActive: (p) => p.startsWith('/surveys') },
    { to: '/guides', label: t('nav.guides'), isActive: (p) => p.startsWith('/guides') },
    { to: '/rules', label: t('nav.rules'), isActive: (p) => p.startsWith('/rules') },
  ];
  const moderatorItems: NavItem[] = userData?.is_moderator ? [
    { to: '/admin/employees', label: t('nav.employees'), isActive: (p) => p.startsWith('/admin/employees') },
    { to: '/admin/create-candidate', label: t('nav.newCandidate'), isActive: (p) => p.startsWith('/admin/create-candidate') },
  ] : [];

  // Moderators have two more links: their menu moves into the bar, and the name appears, one step later
  const isModerator = moderatorItems.length > 0;
  const inlineNav = isModerator ? 'hidden xl:flex' : 'hidden lg:flex';
  const stripNav = isModerator ? 'xl:hidden' : 'lg:hidden';
  const nameBlock = isModerator ? 'hidden 2xl:block' : 'hidden xl:block';

  const renderLink = (item: NavItem) => {
    const active = item.isActive(pathname);
    return (
      <Link
        key={item.to}
        to={item.to}
        aria-current={active ? 'page' : undefined}
        className={`relative inline-flex h-full shrink-0 items-center whitespace-nowrap px-3 text-sm font-medium transition-colors ${active
          ? 'text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-flame'
          : 'text-ink-2 hover:text-ink'}`}
      >
        {item.label}
      </Link>
    );
  };

  const navigation = (
    <>
      {items.map(renderLink)}
      {moderatorItems.length > 0 && <span className="mx-2 my-auto h-5 w-px shrink-0 bg-line-strong" aria-hidden="true" />}
      {moderatorItems.map(renderLink)}
    </>
  );

  const logo = (
    <span className="logo-plate px-1.5 py-1">
      <img className="h-8 w-auto md:h-9" alt="LPG-Trade" src="/logo-lpg-trade.png" />
    </span>
  );

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-page items-center gap-3 px-4 sm:px-6 md:h-16">
        {isTakingTest ? logo : <Link to="/" className="shrink-0">{logo}</Link>}

        {!isTakingTest && (
          <nav aria-label={t('nav.main')} className={`ml-4 h-full items-stretch ${inlineNav}`}>
            {navigation}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <LanguageSelect />
          <ThemeToggle />

          <Menu as="div" className="relative">
            <MenuButton
              className="flex items-center gap-2 rounded py-1 pl-1 pr-1.5 hover:bg-sunken data-[open]:bg-sunken">
              <Avatar name={userData?.name} />
              <span className={`max-w-[180px] text-left leading-tight ${nameBlock}`}>
                <span className="block truncate text-[13px] font-semibold">{userData?.name || '—'}</span>
                {position && <span className="block truncate text-xs text-ink-3">{position}</span>}
              </span>
              <ChevronDownIcon className="h-4 w-4 text-ink-3" aria-hidden="true" />
              <span className="sr-only">{t('header.account')}</span>
            </MenuButton>

            <MenuItems
              className="absolute right-0 z-50 mt-1.5 w-64 rounded-md border border-line bg-surface py-1 shadow-pop focus:outline-none">
              <div className="border-b border-line px-3.5 pb-2.5 pt-2">
                <div className="text-sm font-semibold">{userData?.name || '—'}</div>
                {position && <div className="mt-0.5 text-xs text-ink-3">{position}</div>}
              </div>
              <MenuItem>
                <button type="button" onClick={() => setIsSettingsOpen(true)}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm data-[focus]:bg-sunken">
                  <UserIcon className="h-[18px] w-[18px] text-ink-3" aria-hidden="true" />
                  {t('header.myProfile')}
                </button>
              </MenuItem>
              <MenuItem>
                <button type="button" onClick={() => logout()}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-bad data-[focus]:bg-bad-soft">
                  <ArrowRightStartOnRectangleIcon className="h-[18px] w-[18px]" aria-hidden="true" />
                  {t('logout')}
                </button>
              </MenuItem>
            </MenuItems>
          </Menu>
        </div>
      </div>

      {/* Below desktop width the same links sit in their own row and scroll sideways */}
      {!isTakingTest && (
        <nav aria-label={t('nav.main')} className={`flex h-11 items-stretch overflow-x-auto border-t border-line px-1 sm:px-3 ${stripNav}`}>
          {navigation}
        </nav>
      )}

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </header>
  );
}
