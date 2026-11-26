# Dev Log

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
