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
- `auth.ts` — Auth hooks (`usePasswordLogin`, `useRegister`, `useRefresh`) and `tokenStorage` helper for JWT access/refresh in localStorage. Also exports `logout()` and `handleAuthError()`
- `moderator.ts` — Wrapper hooks for moderator/admin API endpoints (`useModeratorUsers`, `useModeratorSurveys`, `useModeratorUserDetails`)
- The generated client was not regenerated after 2026-12 and still has hooks for endpoints the backend removed (`/api/auth/send-otp/`, `/api/auth/login/`, user update routes); do not use those

**Authentication Flow**:
1. Login with login (phone number or PINFL) and password at `/login`. Sign-in by SMS code (OTP) and the profile-completion step were removed in 2026-12; the backend no longer has those endpoints, and users cannot edit their own account through the API.
2. Registration at `/register`
3. JWT tokens stored in localStorage (`accessToken`, `refreshToken`)
4. `ProtectedRoute` component checks token validity via `tokenStorage.isAccessValid()` (decodes JWT exp)
5. Custom axios instance auto-refreshes expired tokens and queues concurrent failing requests

**Routing** (defined in `src/main.tsx`):
- Main app routes under `<App>` → `<MainLayout>` (Header + Outlet): `/` (profile), `/myprofile`, `/test`, `/surveys/select`, `/session/:id`, `/rules`, `/guides`, `/admin/employees`, `/admin/create-candidate`
- Auth routes under `<AuthLayout>`: `/login`, `/register`
- Certificate route under `<CertificateLayout>`: `/certificate/:id`
- All main app routes are wrapped with `<ProtectedRoute>`
- Admin routes (`/admin/*`) use moderator API endpoints; access is gated by `user.is_moderator` flag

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

Colours, type and shared components were redesigned around the LPG-Trade logo (navy lettering, blue flame, orange flame). Light and dark themes are both supported.

- **Tokens** live in `src/index.css` as CSS variables (a light set in `:root`, a dark set in `:root[data-theme='dark']`) and are mapped to Tailwind colour names in `tailwind.config.js`: `bg`, `surface`, `sunken`, `line`, `ink` / `ink-2` / `ink-3`, `brand` (blue: links, focus, selection), `flame` (orange: the one main action on a screen), `ok` / `warn` / `bad` (+ `-soft`), fixed `navy`, `aqua`. **Never use hex values or Tailwind palette colours (`gray-*`, `cyan-*`, `red-*`, `white`…) in components**: they do not follow the theme.
- **Component classes** (also in `src/index.css`): `btn` + `btn-primary|brand|outline|ghost|danger|danger-solid` (+ `btn-sm|lg|icon`), `input`, `field-label`, `field-error`, `field-hint`, `panel` / `panel-head` / `panel-title` / `panel-body`, `caps`, `data-table`, `tag` + `tag-ok|warn|bad|info`, `notice` + `notice-ok|warn|bad`, `link`, `skeleton`, `logo-plate`, `masthead`.
- **Shared React pieces** in `src/components/ui/`: `Page` (masthead with a training-ground photo + content column; every normal page uses it), `Modal` (dialog or right-hand drawer), `Notice`, `LoadingBlock`, `ErrorBlock`, `EmptyBlock`, `Spinner`, `Avatar`, `ThemeToggle`. Also `DataTable`, `StatusBadge`, `ConfirmationModal` in `src/components/`.
- **Theme**: an inline script in `index.html` sets `data-theme` before the first paint (saved choice in `localStorage.theme`, otherwise the system setting); `src/theme.ts` (`useTheme`) mirrors it for React. The logo has navy lettering, so it always sits on a white `logo-plate`.
- **Fonts** are self-hosted through `@fontsource` (IBM Plex Sans, IBM Plex Mono); `src/styles/fonts.css` lists only the weights and alphabets in use (Uzbek Cyrillic needs the `cyrillic-ext` subset).
- **The certificate page (`/certificate/:id`) is a printed document** rendered to PDF by the server. It is deliberately left out of the redesign: always light, its own typeface (Nunito Sans, loaded only on that route). Do not restyle it with the app's tokens.
- **Test page**: the server ends a test by itself when the last unanswered question gets an answer, so `TestPage` saves an answer when the person leaves a question, and asks for confirmation before the final answer or before finishing early.
- Helpers: `src/utils/format.ts` (dates as dd.mm.yyyy), `src/utils/score.ts` (three-level verdict used on results), `src/photos.ts` (masthead photos).

### Environment Variables

- `VITE_PUBLIC_API_URL` — Backend API base URL (required for production, defaults to `https://api.malaka.hududgaz.uz` for local development)
