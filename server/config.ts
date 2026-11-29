// server/config.ts
//
// Small, environment-driven settings that need to be safe by default in
// development but strict in production. Kept separate from auth.ts so the
// logic can be unit tested without spinning up passport/express.

const DEFAULT_JWT_SECRET = "supersecret";
const DEFAULT_CLIENT_URL = "http://localhost:5002";

/**
 * Returns the JWT signing secret.
 *
 * Falls back to a well-known placeholder in development so the app still
 * boots without extra setup. That same placeholder is refused in
 * production: shipping with a secret anyone can read from this file would
 * let an attacker forge valid auth tokens.
 */
export function getJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.JWT_SECRET || DEFAULT_JWT_SECRET;
  if (secret === DEFAULT_JWT_SECRET && env.NODE_ENV === "production") {
    throw new Error(
      "Refusing to start: JWT_SECRET is not set (or is still the default " +
        "placeholder) while NODE_ENV=production. Set a strong, random " +
        "JWT_SECRET environment variable before deploying."
    );
  }
  return secret;
}

/**
 * Returns the URL the Google OAuth callback should redirect the browser to
 * after a successful login, based on CLIENT_URL. Defaults to the local dev
 * client so nothing breaks for contributors who haven't set it.
 */
export function getOAuthSuccessRedirectUrl(env: NodeJS.ProcessEnv = process.env): string {
  const base = (env.CLIENT_URL || DEFAULT_CLIENT_URL).replace(/\/+$/, "");
  return `${base}/profile`;
}
