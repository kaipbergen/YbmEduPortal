# Dev Log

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
