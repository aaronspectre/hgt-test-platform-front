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
- **motion** (Framer Motion's successor, `motion/react`) for animation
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

Redesigned in 2026-12, then again on 2026-12-11 for the people who take tests ("the client wants a wow effect, animations"): **"pressure and flame"**, the look of gas equipment. Graphite and concrete greys, a bright flame orange for the main action, pipe yellow for flow, a technical display face, and a manometer for the score. The owner does not want navy or blue as interface colours (2026-12-10); the logo keeps its own. Light and dark themes are both supported. No uppercase labels, no monospace figures, no middle-dot meta strings (`Meta` spaces them).

- **Who gets what**: the pages of people who take tests (`/`, `/surveys/select`, `/test`, `/session/:id`, `/rules`, `/guides`, sign-in, the certificate page) have the photo hero, the display face and the motion. The moderator pages (`/admin/*`, the moderator's `SessionDetailsPage`) keep the plain title row (`Page` without `hero`) and only share the colours, buttons and panels. The Django admin is not part of this repo.
- **Background**: a photo of the training ground (`src/photos.ts`, `src/assets/backgrounds/`; `visitPhoto` is picked once per visit, `photoFor(key)` gives a test the same photo every time) sits under the page area, faded under the page colour (`PageBackdrop`). `Page hero` puts the title on a band of the same photo, darkened towards the title, which settles into place; the content rises over the band's lower edge. The sign-in screen's right side cycles through all the photos (crossfade every 6.5 s, a slow drift, a progress strip), with the headline in the display face and three facts on glass cards.
- **Layout**: `MainLayout` + `components/Header.tsx`. On wide screens (`lg`) a fixed graphite sidebar (`w-sidebar`, 272px) holds the brand (`Brand`: flame + "LPG-Trade"), the links (a "Boshqaruv" group for moderators; the current one has a light that slides between links, `layoutId`), language, theme and the person (opens the `SettingsModal` drawer; the icon next to it logs out). Below `lg` a graphite top bar with `Brand compact` and a menu button slides the same column in. On `/test` there is no navigation: `ExamBar` (graphite: flame, title with an answered bar, the timer in the display face, finish; under it the share of time used, pipe yellow to flame with stripes flowing, red in the last minute) is the only bar.
- **Colour roles**: `flame` (#F97316, bright) is the one main action per screen (`btn-primary`: flame with dark text and a glow) and chosen things (a chosen answer, a chosen test, answered cells of the question map). `brand` is the deep orange (#C2410C in the light theme) for links, the current place and secondary actions, because text on it and it on white reach 4.5:1. `amber` (pipe yellow) is flow: the far end of bar fills. Status colours are kept apart: green `ok`, amber-yellow `warn`, red `bad`. Graphite (`charcoal`: `DEFAULT` #1B1E23, `deep` #0E1013, `line`, `raised`) is fixed in both themes: the sidebar, the top bars, the exam bar, `instrument` cards, dialog backdrops.
- **Tokens** live in `src/index.css` as CSS variables (a light set in `:root`, a dark set in `:root[data-theme='dark']`) and are mapped to Tailwind names in `tailwind.config.js`: `bg`, `surface`, `sunken`, `line`, `ink` / `ink-2` / `ink-3`, `brand` (+ `strong`, `soft`, `ink`), `flame` (+ `strong`, `soft`, `ink`), `amber`, `ok` / `warn` / `bad` (+ `-soft`), fixed `charcoal`. Radii: `rounded-control` (10px), `rounded-panel` (18px), `rounded-overlay` (22px). Shadows: `shadow-panel`, `lift`, `pop`, `flame`. **Never use hex values or Tailwind palette colours in page content**: they do not follow the theme. Things on graphite are the exception (white with opacity, the dark theme's status colours as hex), because graphite is the same in both themes.
- **Component classes** (also in `src/index.css`): `btn` + `btn-primary|brand|outline|ghost|danger|danger-solid|glass` (`glass` is for graphite) + `btn-sm|lg|xl|icon` (buttons press in a little), `input`, `field-label`, `field-error`, `field-hint`, `panel` / `panel-head` / `panel-title` / `panel-body`, `instrument` (a graphite card with a warm glow, for results), `display-title`, `small-label`, `data-table`, `tag` + `tag-ok|warn|bad|info`, `notice` + `notice-ok|warn|bad`, `link`, `skeleton` (shimmers), `fill-progress` (score bars: flame to amber) / `fill-time` (amber to flame) / `flow-stripes`.
- **Shared React pieces** in `src/components/ui/`: `Page` (`hero` for the pages above), `Modal` (dialog or right-hand drawer; opens with a short lift, closes faster), `Gauge` (the manometer: 0-100 dial, the outer band red below the pass mark and green above, the needle swings to the score on a spring and the number counts up with it), `Stamp` (the verdict stamped on after the needle settles), `Brand`, `Notice`, `LoadingBlock`, `ErrorBlock`, `EmptyBlock`, `Spinner`, `Avatar`, `ThemeToggle`, `Logo` (the full logo; the dark theme gets the copy with light lettering), `ScoreMeter` (a flat bar, still used on the moderator's session page), `Meta`. `src/components/ResultInstrument.tsx` is a result on an `instrument` card (gauge, stamp, pass mark, tally of answers), used on the home page and the result page. Also `DataTable`, `StatusBadge`, `ConfirmationModal`, `LanguageSelect` (`tone="dark"` on graphite) in `src/components/`.
- **Motion** (`motion` package, imported from `motion/react`): `MotionRoot` (in every layout) sets `reducedMotion="user"`, and `index.css` turns CSS animations off for people who asked their system for less motion; the gauge then shows its value at once. Helpers: `Rise`, `Stagger` / `StaggerItem`, `EASE_OUT` and `riseVariants` (in `ui/easing.ts`). The rule: motion shows what changed or where something came from (the page arriving, a test being chosen, a question coming in from the side the person moved to, an answer's letter turning into a tick, a question-map cell filling, the needle reaching the score); nothing moves while someone is reading or answering.
- **Theme**: an inline script in `index.html` sets `data-theme` before the first paint (saved choice in `localStorage.theme`, otherwise the system setting); `src/theme.ts` (`useTheme`) mirrors it for React. The full logo has navy lettering, so the dark theme shows `public/logo-lpg-trade-dark.png` (`Logo` switches them); on graphite the flame (`/favicon-lpg-trade.png`) appears with "LPG-Trade" in white (`Brand`).
- **Fonts**, self-hosted, `src/styles/fonts.css` lists the subsets: Onest for text (`@fontsource-variable/onest`) and Tektur for display (`font-display`: page titles, scores, the timer, question numbers, the brand; `@fontsource-variable/tektur`, its `standard` files). Both have the Uzbek Cyrillic letters (Ққ Ғғ Ҳҳ Ўў, in `cyrillic-ext`); check that before choosing another face (Unbounded, tried first, lacks Қ Ғ Ҳ). Figures in tables and timers use `tabular-nums`.
- **The certificate itself** is a picture the server draws (Pillow); the page `/certificate/:id` shows it under a hero with the person's name, tilts it into place and passes a light over it once it has loaded. Restyle the page, not the picture.
- **Test page**: the server ends a test by itself when the last unanswered question gets an answer, so `TestPage` saves an answer when the person leaves a question, and asks for confirmation before the final answer or before finishing early. Keep design changes for the test in `components/test/`; `TestPage` holds the logic.
- Helpers: `src/utils/format.ts` (dates as dd.mm.yyyy), `src/utils/score.ts` (verdicts used on results), `src/photos.ts` (photos).

### Environment Variables

- `VITE_PUBLIC_API_URL` — Backend API base URL (required for production, defaults to `https://api.malaka.hududgaz.uz` for local development)
