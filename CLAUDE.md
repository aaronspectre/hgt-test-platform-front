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
- **hls.js** for HLS video streaming (old recordings on the moderator's session page)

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
1. Login with login (usually the PINFL) and password at `/login`. The API field is `login`; `phone` is a separate, optional contact number (registration, profile). Candidates are made on `/admin/create-candidate` from a PINFL, with an access time of 1 hour to 30 days; they have one test, and the server closes the access when it ends (the result stays open for 2 more minutes; the test list, the home page and the menu say so). When it is over the server refuses them (401, code `candidate_expired`), `useCandidateAccessWatch` (in `MainLayout`) asks for the profile every minute so an idle candidate is signed out too, and the sign-in page says why (`src/api/signOutReason.ts`). Sign-in by SMS code (OTP) and the profile-completion step were removed in 2026-12; the backend no longer has those endpoints, and users cannot edit their own account through the API.
2. Registration at `/register`
3. JWT tokens stored in localStorage (`accessToken`, `refreshToken`)
4. `ProtectedRoute` component checks token validity via `tokenStorage.isAccessValid()` (decodes JWT exp)
5. Custom axios instance auto-refreshes expired tokens and queues concurrent failing requests

**Routing** (defined in `src/main.tsx`):
- Main app routes under `<App>` → `<MainLayout>` (Header + Outlet): `/` (profile), `/myprofile`, `/test`, `/surveys/select`, `/surveys/:id/start`, `/session/:id`, `/feedback`, `/admin/feedback`, `/rules`, `/guides`, `/admin/employees`, `/admin/create-candidate`, `/polls/:id`, `/admin/polls`, `/admin/polls/:id`, `/admin/quiz`, `/admin/skills`, `/admin/applications`, `/admin/applications/:id` (these two need `is_recruiter`: `<ModeratorRoute recruiter>`)
- Auth routes under `<AuthLayout>`: `/login`, `/register`
- Routes without the menu, under `<PlainLayout>`: `/certificate/:id` (public), `/apply` (the job application, opened inside Telegram by the bot) and a live quiz on a player's phone, `/quiz` and `/quiz/:code`. The projector, `/admin/quiz/games/:id`, has no layout at all
- All main app routes are wrapped with `<ProtectedRoute>`
- Admin routes (`/admin/*`) use moderator API endpoints and are also wrapped in `<ModeratorRoute>`, which asks `/api/users/me/` and sends anyone who is not a moderator to `/`

**i18n** (`src/i18n.tsx`):
- Large inline dictionary object with keys like `'profile.title'`, `'test.submit'`; newer strings are grouped by area in `src/i18n-extra/*.ts` and merged into the same dictionary
- `useI18n()` hook returns `{ t, lang, setLang }`. Language codes: `uz`, `uz-cyrl`, `ru`
- Language is detected from URL path segment, localStorage `lang` key, or defaults to `uz`
- All new user-facing strings must include all three language translations

**Before a test** (owner, 2026-12-28: instructions before the start):
- The list (`SurveySelectionPage`) leads to the test's instructions (`TestInstructionsPage`, `/surveys/:id/start`), whose button works once "I have read them" is ticked. Nothing is sent before that button: the server starts the clock with the session, before the face check, and the instructions say so. A test that already runs is continued straight from the list.
- `useTestStart` (`src/hooks/`) starts or continues a test on both pages; `src/utils/surveys.ts` says why one cannot be started. The strings are in `src/i18n-extra/instructions.ts` and must match what `TestPage` and the server do.

**Reviews of the platform** (`src/api/feedback.ts`; rules in the backend's `apps/feedback`): `FeedbackPage` for everybody, `AdminFeedbackPage` for moderators, with the number of unread ones in the menu. They carry the person's name, and the form says so.

**Telegram** (`src/api/telegram.ts`, `ConnectTelegram` in the profile drawer; rules in the backend's `apps/telegram`): the server gives the bot's address with a one-time code, shown as a QR code and a button, and the drawer asks every 3 seconds whether Start was pressed. Hidden when the server has no bot. The bot's messages link to `/surveys/<id>/start`, `/surveys/select` and `/guides`: keep those addresses. `QrCode` (`components/ui/`) draws the server's QR codes, here and on the quiz projector.

**Anonymous surveys** (`src/api/polls.ts`, `polls` in the API because "survey" means a test there):
- Open ones are cards on the home page; `PollPage` shows all questions at once and sends everything in one request. Nothing is kept in the browser or sent before that.
- The box above the first question (`polls.privacy*`) says what is stored. It must match what the backend does (`apps/polls/models.py`): change both together, and promise no more.

**Live quiz** (`src/api/quiz.ts`, `src/components/quiz/`; rules in the backend's `apps/quiz`):
- `QuizPage` is the player's phone, `QuizHostPage` the projector with the host's buttons. Both follow the state, which is the same for everybody and asked for once a second; what a question shows depends on `opens_at` / `closes_at` against the server's clock (`useServerClock`), never on when an answer arrived.
- A player's own result is asked for after each question at a random moment within two seconds, so 400 phones don't ask at once. Don't poll it.
- The projector is sized with `clamp()` and `vw` to be read from the back of a hall and must fit 1280x720 without scrolling. Page Down and the right arrow (a presentation remote) press the main button.

**Skills map** (`src/api/skills.ts`; rules in the backend's `apps/surveys/skills.py`):
- `AdminSkillsPage` (every number opens the people behind it in a drawer; a name goes to `/admin/employees?user=<id>`, which opens that person's panel) and `MySkills` on the home page.
- A state's tag and bar colour come from `src/utils/skills.ts`. The server decides the state; don't work it out here.

**Job applications** (`src/api/hiring.ts`; rules in the backend's `apps/hiring`):
- `ApplyPage` runs inside Telegram with nobody signed in. Who is applying is Telegram's signed data from the address (`src/utils/telegram.ts`), sent in a header; it uses plain axios, because `customInstance` answers a 401 by going to the sign-in page. Telegram's own script is loaded only there, and the form works without it.
- The consent text is the lawyer's (owner, 2026-12-13): the reminder above the box (`apply.reminder`) and the box (`apply.consent`). Don't reword it without them; the Uzbek and Russian are translations of the English they sent.

**Returning after sign-in** (`src/utils/returnTo.ts`): someone sent to `/login` from a page comes back to it after signing in or registering. Kept for the tab only; signing out forgets it.

**State Management**:
- Server state: TanStack Query (via Orval-generated hooks from `src/api/generated/`)
- Client state: `useAuthStore` (Zustand with `persist` middleware, stored as `auth-user` in localStorage) in `src/stores/authStore.ts`
- `AuthUser` type includes `is_moderator` flag that controls admin route visibility

**Components** (`src/components/`):
- Barrel export in `src/components/index.ts` for shared components (Header, FaceVerificationModal, FaceMonitoring)
- `auth/` — form components (LoginForm, RegisterForm, FormButton, FormContainer)
- `test/` — test-taking UI (ExamBar with the timer, QuestionCard, QuestionNavigator)
- `HowTestsWork.tsx` (strings in `src/i18n-extra/howto.ts`) — how questions are chosen and the result counted, on the rules page (`/rules`), its scoring part (`ScoringRules`) also in the instructions before a test; candidates don't see the parts about work domain and level. The rules are the backend's, and its admin has the full version for staff ("How tests work"): change both together
- `ViolationRules.tsx` (+ `src/utils/violations.ts`) — a survey's counted violations and the count that ends the test; shown in the instructions before the start (`/surveys/:id/start`) and on the rules page (`/rules`), which lists each open test's time, question count and pass mark from the surveys API
- Reusable shared components: `DataTable`, `StatusBadge`, `ConfirmationModal`, `SettingsModal`, `LoadingSvg`

**Custom Hooks** (`src/hooks/`):
- `useDebounce` — debounced value hook (used in admin search)
- `useBodyScrollLock` — locks body scroll when modals are open

### Design system

Redesigned in 2026-12, then again on 2026-12-11 for the people who take tests (the client wants a "wow effect" and animations; the owner then asked for a formal look: "too techie, use formal", formal charts, no dark header in the light theme). The result: neutral greys, a bright flame orange for the main action, a formal serif for titles, report-style charts, photos of the training ground, and motion that shows what changed. The owner does not want navy or blue as interface colours (2026-12-10); the logo keeps its own. Light and dark themes are both supported. No uppercase labels, no monospace figures, no middle-dot meta strings (`Meta` spaces them).

- **Who gets what**: the pages of people who take tests (`/`, `/surveys/select`, `/surveys/:id/start`, `/feedback`, `/test`, `/session/:id`, `/polls/:id`, `/rules`, `/guides`, sign-in, the certificate page) have the hero titles (`Page hero`) in the serif and the motion. The moderator pages (`/admin/*`, the moderator's `SessionDetailsPage`) keep the plain title row (`Page` without `hero`) and only share the colours, buttons and panels. The Django admin is not part of this repo.
- **Light theme means light headers**: every bar follows the theme (the phone top bar, `ExamBar`, the certificate page's bar, the phone band of the sign-in page). Only the side menu and the sign-in picture are graphite in both themes, as they were before.
- **Background**: photos of the training ground (`src/photos.ts`, `src/assets/backgrounds/`) sit under the whole page area, faded under the page colour (`PageBackdrop`, in `MainLayout` and on the certificate page). It is fixed and the page's **only** photo layer (owner, 2026-12-14): `Page hero` sets its title straight on it. Until then the hero had a band of the same photo of its own, which showed the photo twice and slid up as the page scrolled; don't bring that back. `photoFor(key)` gives a test's card the same photo every time.
- **Slideshow** (owner, 2026-12-11 for the home page; 2026-12-14: "bg supposed to be slideshow", so every page): the site has one slideshow (`photos.ts`: a shared step count, `runSlideshow`; hooks `useSlidePhoto` / `useSlideshow` in `src/hooks/usePhotoSlideshow.ts`). It starts at the photo of the visit (`visitPhoto`) and moves on every 6.5 s (`PHOTO_MS`) on the sign-in screen and on every page with `PageBackdrop`, except the test screen, where it stands still. Photo layers show the step's photo through `PhotoSlides` (the next one fades in over 1.6 s), and the next page keeps the photo that was on. It stands still for people who asked for less motion, and a tab in the background keeps its photo. The sign-in screen's right side shows it under graphite with a slow zoom, a progress strip, the headline and three facts on glass cards.
- **Layout**: `MainLayout` + `components/Header.tsx`. On wide screens (`lg`) a fixed graphite sidebar (`w-sidebar`, 272px) holds the logo (`Brand`), the links (a "Boshqaruv" group for moderators; the current one has a light that slides between links, `layoutId`), language, theme and the person (opens the `SettingsModal` drawer; the icon next to it logs out). Below `lg` a light top bar with the logo and a menu button slides the same column in. On `/test` there is no navigation: `ExamBar` (title with an answered bar, the timer with a status dot, finish; under it the share of time used, pipe yellow to flame with stripes flowing, red in the last minute) is the only bar.
- **Colour roles**: `flame` (#F97316, bright) is the one main action per screen (`btn-primary`: flame with dark text) and chosen things (a chosen answer, a chosen test, answered cells of the question map). `brand` is the deep orange (#C2410C in the light theme) for links, the current place, question numbers and secondary actions, because text on it and it on white reach 4.5:1. `amber` is the far end of the time bar. Results use the status colours, not orange: green `ok` passed, red `bad` failed (the ring chart and the score bars of the results list), amber-yellow `warn`. Graphite (`charcoal`: `DEFAULT` #1B1E23, `deep` #0E1013, `line`, `raised`) is fixed: the sidebar, the sign-in picture, dialog backdrops, video frames.
- **Tokens** live in `src/index.css` as CSS variables (a light set in `:root`, a dark set in `:root[data-theme='dark']`) and are mapped to Tailwind names in `tailwind.config.js`: `bg`, `surface`, `sunken`, `line`, `ink` / `ink-2` / `ink-3`, `brand` (+ `strong`, `soft`, `ink`), `flame` (+ `strong`, `soft`, `ink`), `amber`, `ok` / `warn` / `bad` (+ `-soft`), fixed `charcoal`. Radii: `rounded-control` (10px), `rounded-panel` (18px), `rounded-overlay` (22px). Shadows: `shadow-panel`, `lift`, `pop`, `flame`. **Never use hex values or Tailwind palette colours in page content**: they do not follow the theme. Things on graphite are the exception (white with opacity), because graphite is the same in both themes.
- **Component classes** (also in `src/index.css`): `btn` + `btn-primary|brand|outline|ghost|danger|danger-solid` + `btn-sm|lg|xl|icon` (buttons press in a little), `input`, `field-label`, `field-error`, `field-hint`, `panel` / `panel-head` / `panel-title` / `panel-body`, `display-title`, `small-label`, `data-table`, `tag` + `tag-ok|warn|bad|info`, `notice` + `notice-ok|warn|bad`, `link`, `skeleton` (shimmers), `fill-progress` (the moderator's `ScoreMeter`) / `fill-time` (the exam's time bar) / `flow-stripes`.
- **Shared React pieces** in `src/components/ui/`: `Page` (`hero` for the pages above), `Modal` (dialog or right-hand drawer; opens with a short lift, closes faster), `ScoreRing` (a score out of 100 as a report-style ring chart: grey track, a solid green or red arc, a dark tick at the pass mark, the number in the serif; the arc draws and the number counts up as it appears), `Brand`, `Notice`, `LoadingBlock`, `ErrorBlock`, `EmptyBlock`, `Spinner`, `Avatar`, `ThemeToggle`, `ScoreMeter` (a flat bar, on the moderator's session page), `Meta`. `src/components/ResultCard.tsx` is a result on a panel (the ring, the verdict tag, points, pass mark, the tally of answers), used on the home page and the result page. Also `DataTable`, `StatusBadge`, `ConfirmationModal`, `LanguageSelect` (`tone="dark"` on graphite) in `src/components/`.
- **Motion** (`motion` package, imported from `motion/react`): `MotionRoot` (in every layout) sets `reducedMotion="user"`, and `index.css` turns CSS animations off for people who asked their system for less motion; the ring then shows its value at once. Helpers: `Rise`, `Stagger` / `StaggerItem`, `EASE_OUT` and `riseVariants` (in `ui/easing.ts`). The rule: motion shows what changed or where something came from (the page arriving, a test being chosen, a question coming in from the side the person moved to, an answer's letter turning into a tick, a question-map cell filling, a chart drawing); nothing moves while someone is reading or answering, apart from the faded background photos, which stand still on the test screen.
- **Theme**: an inline script in `index.html` sets `data-theme` before the first paint (saved choice in `localStorage.theme`, otherwise the system setting); `src/theme.ts` (`useTheme`) mirrors it for React.
- **Logo** (owner, 2026-12-28: "LPG trade малака платформаси"): `Brand` is the flame (`/favicon-lpg-trade.png`) with "LPG Trade" and, under it, `shell.appName` ("Malaka platformasi", in the site's language), as text: `tone="graphite"` in the side menu, `page` everywhere else, so it follows the theme. Until then most pages showed the company's picture (`public/logo-lpg-trade*.png`, no longer used here). The certificate, which the server draws, keeps that picture and the company's name.
- **Fonts**, self-hosted, `src/styles/fonts.css` lists the subsets: Onest for text, numbers in lists, the timer and the question map (`@fontsource-variable/onest`); Source Serif 4 for display (`font-display`: page titles, test names on cards, scores, question numbers; `@fontsource-variable/source-serif-4`, its `opsz` files, semibold). Both have the Uzbek Cyrillic letters (Ққ Ғғ Ҳҳ Ўў, in `cyrillic-ext`); check that before choosing another face. Tried and dropped: Unbounded (lacks Қ Ғ Ҳ), Tektur (the owner found it too technical). Figures in tables and timers use `tabular-nums`.
- **The certificate itself** is a picture the server draws (Pillow); the page `/certificate/:id` shows it under a hero title with the person's name, tilts it into place and passes a light over it once it has loaded. Restyle the page, not the picture.
- **Guides page** (`/guides`, `pages/guides/GuidesPage.tsx`): one list in which a folder opens in place under its own row, like a dropdown, and folders inside it open inside it (owner, 2026-12-11: "dropdown, not another page"; before, a folder replaced the list, with breadcrumbs and a Back row). Each folder asks for its own items (`/api/resources/<id>/children/`) when it opens, ahead of time on hover or focus, and shows how many it holds (`children_count`, Russian in its three plural forms). Open folders sit on a slightly darker band, set in under the folder's icon with a thin orange rule.
- **Test page**: the server ends a test by itself when the last unanswered question gets an answer, so `TestPage` saves an answer when the person leaves a question, and asks for confirmation before the final answer or before finishing early. Keep design changes for the test in `components/test/`; `TestPage` holds the logic.
- Helpers: `src/utils/format.ts` (dates as dd.mm.yyyy), `src/utils/score.ts` (verdicts used on results), `src/photos.ts` (photos).

### Environment Variables

- `VITE_PUBLIC_API_URL` — Backend API base URL (required for production, defaults to `https://api.malaka.hududgaz.uz` for local development)
