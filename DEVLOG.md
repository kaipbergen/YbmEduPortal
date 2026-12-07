# Dev Log

## 2026-12-07

Picked up the first two follow-ups from the 2026-12-03 entry, then found a
third real bug while reconciling `materials.tsx` with `courses.tsx`.

- **Removed leftover debug output**: `materials.tsx` logged the fetched,
  selected, and filtered materials on every render, and the
  `PUT /api/profile/photo` handler (`server/routes.ts`) logged request
  internals on every call — leftover `console.log`s from development that
  never got cleaned up. Also deleted `server/test.ts`, a stray
  `"Hello world from ts-node!"` scratch file that wasn't picked up by any
  test glob or import.
- **Made the materials page i18n-driven**: `/materials` compared
  `material.type` against a hardcoded English category list, and every
  label on the page (title, "Categories", empty states, the download
  link) was a hardcoded English string with no `useTranslation` hookup —
  the same bug pattern already fixed for `/courses` on 2026-12-03, just
  not yet applied here. Extracted `client/src/lib/materialFilter.ts`
  (mirrors `courseFilter.ts`) and wired the page to `react-i18next`, with
  a `materials` section added to both locale files.
- **Fixed the contact form accepting blank/invalid enquiries**: both
  `POST /api/enquiries` and the contact form's `zodResolver` used
  `insertEnquirySchema`, generated straight from the Drizzle table
  definition — it only knows the columns are non-null `text`, so `""`
  passed for every field and any string at all passed as the email, and
  the form has no HTML `required` attributes either. Added
  `shared/validation.ts` with a real `enquirySchema` (non-empty
  trimmed fields, actual email format) used by both sides, consistent
  with the email/password validation `register`/`login` already enforce.
  Widened the `npm test` glob to include `shared/**/*.test.ts` now that
  `shared/` holds logic worth testing.
- Ran `npm run check`, `npm test` (37 passing), and `npm run build` after
  each change; all green.

### Ideas for next time

- No tests yet for the Express routes themselves (only the pure
  helper/validation logic) — `server/routes.ts` imports `db` directly with
  no seam for mocking, so real route-level coverage needs either a test
  database (Postgres is available locally, but there's no CI service
  container or seeding/teardown story yet) or introducing dependency
  injection for `db` first. This has been on the list for a few entries
  now and is probably the single highest-value next step.
- `register.tsx`/`login.tsx` still do ad-hoc `react-hook-form` validation
  (required-only, no email format check) instead of sharing a schema with
  the server the way the contact form now does with `enquirySchema` —
  worth reconciling once there's a shared client/server validation
  convention in place.
- Consider installing a headless-browser tool (Playwright/chromium-cli) in
  this project so future frontend changes can get an actual visual check
  instead of an HTTP-level smoke test.

## 2026-12-03

Picked up the first follow-up from the 2026-11-29 entry, then found two more
real bugs while verifying the fixes.

- **Fixed the `NaN` route-param bug**: `GET /api/courses/:id` and
  `GET /api/materials/:courseId` ran `Number(req.params.id)` with no
  validation, so a non-numeric id silently became `NaN` instead of a clean
  400. Added `parsePositiveIntParam()` (`server/validation.ts`) and used it
  in both routes.
- **Fixed course filtering breaking in non-English locales**: the `/courses`
  page filtered with `course.type === type.label`, comparing the stored,
  language-independent course type (e.g. `"General English"`, from
  `server/seed.ts`) against the *translated* tab label. That only matched in
  English; in Russian, `"Общий английский"` never equals `"General English"`,
  so the General English tab silently showed zero courses. Extracted a
  stable id→type mapping into `client/src/lib/courseFilter.ts` and wired
  `npm test` to also run `client/src/**/*.test.ts` so this kind of
  client-side logic actually gets covered.
- **Fixed a server-startup crash found while manually testing the above**:
  running `npm run dev` with no `.env` file crashed immediately —
  `passport-google-oauth20`'s `Strategy` throws synchronously when
  `clientID` is empty, and `server/auth.ts` constructed it unconditionally.
  The README documents `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` as optional
  ("only for Google login"), so the whole app shouldn't refuse to boot
  without them. `isGoogleOAuthConfigured()` (`server/config.ts`) now gates
  the strategy and the `/google`/`/google/callback` routes, which return 503
  instead of hitting a strategy that was never registered.
- **Code-split the client bundle**: every route but `/` was a static import
  in `client/src/App.tsx`, so Vite bundled courses/materials/auth/payment
  pages into the single ~675 kB chunk every visitor downloaded just to see
  the landing page (flagged as an idea in the 2026-11-29 entry). Switched
  all non-landing routes to `React.lazy()` behind one `<Suspense>`; the main
  chunk dropped to ~483 kB and the build's chunk-size warning is gone.
- Verified manually: `npm run dev` with no `.env` now boots and serves `/`,
  `/courses`, `/materials`, `/login`, `/register`, and a 404 path
  successfully (curl smoke test — this sandbox has no headless-browser
  tooling installed, so the check was HTTP-level: every route's HTML shell
  and lazy-loaded source module returned 200, and `/api/auth/google`
  returned a clean 503 instead of crashing the process).

### Ideas for next time

- No tests yet for the Express routes themselves (only the pure
  helper/validation logic) — `server/routes.ts` imports `db` directly with
  no seam for mocking, so real route-level coverage needs either a test
  database or introducing dependency injection for `db` first.
- `client/src/pages/materials.tsx` has three leftover `console.log` debug
  statements and its category list is hardcoded in English, unlike
  `courses.tsx` which is now i18n-driven — worth reconciling.
- Consider installing a headless-browser tool (Playwright/chromium-cli) in
  this project so future frontend changes can get an actual visual check
  instead of an HTTP-level smoke test.

## 2026-11-29

Picked up both follow-ups left open in the 2026-11-26 entry below.

- **Made the Google OAuth redirect configurable**: it was hardcoded to
  `http://localhost:5002/profile`, which would send every user to the
  wrong place outside local dev. `server/config.ts` now builds it from a
  `CLIENT_URL` env var (defaulting to the old local URL), and
  `server/auth.ts` uses it.
- **Guarded against the default `JWT_SECRET` in production**:
  `getJwtSecret()` (`server/config.ts`) now throws at startup if
  `NODE_ENV=production` and `JWT_SECRET` is unset or still the literal
  `"supersecret"` placeholder, instead of silently signing tokens with a
  secret anyone can read from the source.
- **Fixed a second hardcoded-localhost bug found while doing the above**:
  `PUT /api/profile/photo` built the saved avatar URL as
  `http://localhost:<port>/uploads/<file>` unconditionally, so every
  stored avatar URL 404s for users as soon as the app runs anywhere but a
  developer's machine. `buildUploadUrl()` (`server/upload.ts`) now
  derives the origin from the incoming request instead.
- **Deduped the `JWT_SECRET` fallback** that `server/routes.ts` computed
  independently of `server/auth.ts`, in favor of the one shared,
  production-guarded `getJwtSecret()`.
- **Added tests** for all of the above (`server/config.test.ts`, plus new
  cases in `server/upload.test.ts`).
- **Filled in the README's table of contents**: `Installation`,
  `Environment Variables`, `Development`, `Production`, and
  `Project Structure` were listed but never written. Added an
  `.env.example` alongside the new Environment Variables section so the
  required vars (`DATABASE_URL`, `JWT_SECRET`, `GOOGLE_CLIENT_ID/SECRET`,
  `CLIENT_URL`, `PORT`, `NODE_ENV`) are documented in one place.

### Ideas for next time

- `courseId`/`id` route params (`server/routes.ts`) go through `Number()`
  with no validation; a non-numeric id silently becomes a `NaN` query
  instead of a clean 400.
- No tests yet for the Express routes themselves (only the pure
  helper/validation logic) — worth adding `supertest`-based coverage for
  `/api/courses`, `/api/materials`, and `/api/enquiries`.
- The large shared JS chunk Vite warns about on build (~675 kB) could be
  split with dynamic `import()` for rarely-visited routes.

## 2026-11-26

- **Fixed a path traversal bug** in `PUT /api/profile/photo`: the handler
  wrote uploads using the client-supplied `file.originalname` as the
  filename, so an authenticated user could write files outside
  `uploads/`. Replaced it with a randomly generated filename
  (`server/upload.ts`) derived only from a validated image MIME type, plus
  a multer file-size/type filter.
- **Added the project's first tests** (`server/*.test.ts`, run via
  `npm test` using Node's built-in test runner through `tsx`) covering the
  upload filename/MIME logic and the new auth validation schemas.
- **Added input validation** to `/api/auth/register` and
  `/api/auth/login` (`server/validation.ts`): a real email format and an
  8+ character password are now required on registration instead of any
  non-empty strings; emails are normalized (trim + lowercase) before
  hitting the database.
- **Added CI** (`.github/workflows/ci.yml`) running typecheck, tests, and
  build on push/PR — there was none before.
- **Removed dead code**: `server/storage.ts` (`MemStorage`/`IStorage`)
  was never imported anywhere — all routes go through Drizzle/`db`
  directly. Confirmed with a repo-wide grep before deleting.

### Found but left out of scope

- The Google OAuth callback redirect in `server/auth.ts` is hardcoded to
  `http://localhost:5002/profile`, which will silently misbehave in any
  non-local deployment. Should come from an env var.
- `JWT_SECRET` falls back to the literal string `"supersecret"` if the
  env var isn't set. Fine for local dev, but worth a startup check that
  refuses to boot with the default secret when `NODE_ENV=production`.

### Ideas for next time

- Move the OAuth redirect URL and port into configuration instead of
  hardcoding `localhost:5002`.
- Add a production-time guard against the default `JWT_SECRET`.
