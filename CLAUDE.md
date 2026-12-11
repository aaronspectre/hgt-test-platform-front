# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
npm run dev              # Start development server (Vite)
npm run build            # Build for production
npm run lint             # ESLint (flat config, TypeScript + React hooks + React Refresh)
npm run preview          # Preview production build
npm run generate:api     # Fetch swagger.json from backend + regenerate API client
npm run update:swagger   # Update swagger.json only (curl from backend)
npm run orval            # Regenerate API client from existing swagger.json
```

No test runner is configured in this project.

## Architecture Overview

React + TypeScript + Vite application for an employee testing/certification platform with tri-language support (Uzbek Latin, Uzbek Cyrillic, Russian).

### Tech Stack
- **React 19** with TypeScript, **Vite 7** for build
- **Tailwind CSS 3** with @tailwindcss/forms and @tailwindcss/typography
- **TanStack React Query 5** for server state
- **Zustand 5** for client state (persisted auth store)
- **React Router v7** (createBrowserRouter) for routing
- **Orval 7** for generating React Query hooks from OpenAPI spec
- **react-hook-form** for form handling
- **@headlessui/react** + **@heroicons/react** for UI primitives and icons
- **face-api.js** for face verification during tests
- **hls.js** for HLS video streaming in guides page

### Key Files & Patterns

**API Layer** (`src/api/`):
- `config.ts` — `BASE_URL` from `VITE_PUBLIC_API_URL` env var (defaults to `https://api.malaka.hududgaz.uz`)
- `generated/` — **DO NOT EDIT** — Orval auto-generates `respondentWebAPI.ts` and `models/` from `swagger.json`. Orval config in `orval.config.cjs` uses `react-query` client mode with `customInstance` mutator. Swagger source: `https://api.savollar.leetcode.uz/api/schema/?format=json`
- `mutator/custom-instance.ts` — Axios instance with request interceptor (adds JWT Bearer token + Accept-Language header) and response interceptor (automatic 401 → token refresh with queued retry, redirects to `/login` on refresh failure)
- `auth.ts` — Auth hooks (`usePasswordLogin`, `useRegister`, `useRefresh`) and `tokenStorage` helper for JWT access/refresh in localStorage. Also exports `logout()` and `handleAuthError()`. `logout()` first sends `POST /api/auth/logout/` with the refresh token (a keepalive `fetch`, not awaited, errors ignored): the server revokes that token and clears the private-media cookies; signing out never waits for it
- `moderator.ts` — Wrapper hooks for moderator/admin API endpoints (`useModeratorUsers`, `useModeratorSurveys`, `useModeratorUserDetails`, `useModeratorUserSessionDetails`). The language is part of their query keys (the server translates titles per `Accept-Language`, which the generated keys do not include), so switching it fetches again. The whole employees list is kept 5 minutes and not refetched on window focus; a page that changes an employee invalidates `MODERATOR_USERS_KEY`
- Choices of a test question are shown in the order the server sends (it shuffles them); `useGetQuestion` keeps a question 5 minutes (`QUESTION_STALE_MS`) and the test page prefetches the neighbours with the generated query options, into the same cache entry
- The generated client was not regenerated after 2026-12 and still has hooks for endpoints the backend removed (`/api/auth/send-otp/`, `/api/auth/login/`, user update routes); do not use those

**Authentication Flow**:
1. Login with login (usually the PINFL) and password at `/login`. The API field is `login`; `phone` is a separate, optional contact number (registration, profile). Candidates are made on `/admin/create-candidate` from a PINFL, with an access time of 1 hour to 30 days; when it is over the server refuses them (401, code `candidate_expired`) unless a test of theirs is running, `useCandidateAccessWatch` (in `MainLayout`) asks for the profile every minute so an idle candidate is signed out too, and the sign-in page says why (`src/api/signOutReason.ts`). Sign-in by SMS code (OTP) and the profile-completion step were removed in 2026-12; the backend no longer has those endpoints, and users cannot edit their own account through the API.
2. Registration at `/register`
3. JWT tokens stored in localStorage (`accessToken`, `refreshToken`)
4. `ProtectedRoute` component checks token validity via `tokenStorage.isAccessValid()` (decodes JWT exp)
5. Custom axios instance auto-refreshes expired tokens and queues concurrent failing requests

**Routing** (defined in `src/main.tsx`):
- Main app routes under `<App>` → `<MainLayout>` (Header + Outlet): `/` (profile), `/myprofile`, `/test`, `/surveys/select`, `/session/:id`, `/rules`, `/guides`, `/admin/employees`, `/admin/create-candidate`
- Auth routes under `<AuthLayout>`: `/login`, `/register`
- Certificate route under `<CertificateLayout>`: `/certificate/:id`
- All main app routes are wrapped with `<ProtectedRoute>`
- Admin routes (`/admin/*`) use moderator API endpoints and are also wrapped in `<ModeratorRoute>`, which asks `/api/users/me/` and sends anyone who is not a moderator to `/`

**i18n** (`src/i18n.tsx`):
- Large inline dictionary object with keys like `'profile.title'`, `'test.submit'`; newer strings are grouped by area in `src/i18n-extra/*.ts` and merged into the same dictionary
- `useI18n()` hook returns `{ t, lang, setLang }`. Language codes: `uz`, `uz-cyrl`, `ru`
- Language is detected from URL path segment, localStorage `lang` key, or defaults to `uz`
- All new user-facing strings must include all three language translations

**State Management**:
- Server state: TanStack Query (via Orval-generated hooks from `src/api/generated/`)
- Client state: `useAuthStore` (Zustand with `persist` middleware, stored as `auth-user` in localStorage) in `src/stores/authStore.ts`
- `AuthUser` type includes `is_moderator` flag that controls admin route visibility

**Components** (`src/components/`):
- Barrel export in `src/components/index.ts` for shared components (Header, FaceVerificationModal, FaceMonitoring)
- `auth/` — form components (LoginForm, RegisterForm, FormButton, FormContainer)
- `test/` — test-taking UI (ExamBar with the timer, QuestionCard, QuestionNavigator)
- `ViolationRules.tsx` (+ `src/utils/violations.ts`) — a survey's counted violations and the count that ends the test; shown before the start (`/surveys/select`) and on the rules page (`/rules`), which lists each open test's time, question count and pass mark from the surveys API
- Reusable shared components: `DataTable`, `StatusBadge`, `ConfirmationModal`, `SettingsModal`, `LoadingSvg`

**Custom Hooks** (`src/hooks/`):
- `useDebounce` — debounced value hook (used in admin search)
- `useBodyScrollLock` — locks body scroll when modals are open

### Design system

Redesigned in 2026-12. Colours (changed on 2026-12-10, when the owner asked for neutral colours instead of the logo's navy and blue): neutral warm greys with one accent, orange. The logo keeps its own colours. Light and dark themes are both supported. The aim is a plain, practical tool: no uppercase labels, no monospace figures.

- **Background**: as in the first version of the site, a photo of the training ground (`src/photos.ts`, `src/assets/backgrounds/`) fills the page area behind the content, faded under the page colour (`PageBackdrop`; one random photo per visit). The sign-in screen has none: its right side is charcoal with the logo's flame.
- **Layout**: `MainLayout` + `components/Header.tsx`. On wide screens (`lg`) a fixed charcoal sidebar (`w-sidebar`, 264px) holds the flame, the links (a "Boshqaruv" group for moderators), language, theme and the person (opens the `SettingsModal` drawer; the icon next to it logs out). Below `lg` a white top bar with the logo and a menu button slides the same column in. On `/test` there is no navigation at all: `ExamBar` (flame, title, answered count, time left, finish) is the only bar.
- **Colour roles**: orange (`brand`) is everything that can be clicked, the current place and progress; everything else is grey. In the light theme `brand` is a deep orange (#C2410C) so that white text on it and orange text on white both reach 4.5:1; the dark theme uses the bright orange (#F97316) with near-black text on it. `flame` (bright orange) and `amber` are only the far ends of the two bar fills. Status colours are kept apart from orange: green `ok`, amber-yellow `warn`, red `bad`. Plain notices are grey, not orange. The sidebar and the sign-in column are charcoal in both themes.
- **Tokens** live in `src/index.css` as CSS variables (a light set in `:root`, a dark set in `:root[data-theme='dark']`) and are mapped to Tailwind names in `tailwind.config.js`: `bg`, `surface`, `sunken`, `line`, `ink` / `ink-2` / `ink-3`, `brand` (+ `strong`, `soft`, `ink` = text on brand), `flame` (+ `strong`, `soft`), `amber`, `ok` / `warn` / `bad` (+ `-soft`), fixed `charcoal` (+ `deep`: dimmed backdrops, video frames). Radii: `rounded-control` (8px: buttons, inputs, small boxes), `rounded-panel` (14px), `rounded-overlay` (18px: dialogs). **Never use hex values or Tailwind palette colours (`gray-*`, `red-*`, `white`…) in page content**: they do not follow the theme. The charcoal sidebar is the exception, because it is charcoal in both themes (its active item's icon is a fixed orange, #EA580C).
- **Component classes** (also in `src/index.css`): `btn` + `btn-primary|brand|outline|ghost|danger|danger-solid` (+ `btn-sm|lg|icon`), `input`, `field-label`, `field-error`, `field-hint`, `panel` / `panel-head` / `panel-title` / `panel-body`, `small-label` (muted sentence-case label), `data-table`, `tag` + `tag-ok|warn|bad|info`, `notice` + `notice-ok|warn|bad`, `link`, `skeleton`, `fill-progress` (score bar: deep to bright orange) / `fill-time` (time used in a test: orange to amber).
- **Shared React pieces** in `src/components/ui/`: `Page` (title row with optional back link, eyebrow, subtitle and actions, then the content; every normal page uses it), `Modal` (dialog or right-hand drawer), `Notice`, `LoadingBlock`, `ErrorBlock`, `EmptyBlock`, `Spinner`, `Avatar`, `ThemeToggle`, `Logo` (the full logo; the dark theme gets the copy with light lettering), `ScoreMeter` (score out of 100 with the 55/85 verdict marks), `Meta` (short facts on one line, spaced instead of joined by dots). Also `DataTable`, `StatusBadge`, `ConfirmationModal`, `LanguageSelect` (`tone="dark"` in the sidebar) in `src/components/`.
- **Theme**: an inline script in `index.html` sets `data-theme` before the first paint (saved choice in `localStorage.theme`, otherwise the system setting); `src/theme.ts` (`useTheme`) mirrors it for React. The full logo has navy lettering, so the dark theme shows `public/logo-lpg-trade-dark.png`, the same image with light lettering (`Logo` switches them); on the charcoal sidebar the flame (`/favicon-lpg-trade.png`) appears with "LPG-Trade" set in white.
- **Font**: Onest, one variable family for everything, self-hosted through `@fontsource-variable/onest`; `src/styles/fonts.css` lists the Latin and Cyrillic subsets (Uzbek Cyrillic needs `cyrillic-ext`). Figures in tables and timers use `tabular-nums`.
- **The certificate page (`/certificate/:id`) is a printed document** rendered to PDF by the server. It is deliberately left out of the redesign: always light, its own typeface (Nunito Sans, loaded only on that route). Do not restyle it with the app's tokens.
- **Test page**: the server ends a test by itself when the last unanswered question gets an answer, so `TestPage` saves an answer when the person leaves a question, and asks for confirmation before the final answer or before finishing early.
- Helpers: `src/utils/format.ts` (dates as dd.mm.yyyy), `src/utils/score.ts` (three-level verdict used on results), `src/photos.ts` (background photos).

### Environment Variables

- `VITE_PUBLIC_API_URL` — Backend API base URL (required for production, defaults to `https://api.malaka.hududgaz.uz` for local development)
