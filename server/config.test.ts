import { test } from "node:test";
import assert from "node:assert/strict";
import { getJwtSecret, getOAuthSuccessRedirectUrl, isGoogleOAuthConfigured } from "./config";

test("getJwtSecret returns the configured secret when set", () => {
  const secret = getJwtSecret({ JWT_SECRET: "a-real-secret", NODE_ENV: "development" } as NodeJS.ProcessEnv);
  assert.equal(secret, "a-real-secret");
});

test("getJwtSecret falls back to the default secret outside production", () => {
  const secret = getJwtSecret({ NODE_ENV: "development" } as NodeJS.ProcessEnv);
  assert.equal(secret, "supersecret");
});

test("getJwtSecret throws when the default secret would be used in production", () => {
  assert.throws(() => getJwtSecret({ NODE_ENV: "production" } as NodeJS.ProcessEnv));
});

test("getJwtSecret does not throw in production once a real secret is set", () => {
  const secret = getJwtSecret({ JWT_SECRET: "a-real-secret", NODE_ENV: "production" } as NodeJS.ProcessEnv);
  assert.equal(secret, "a-real-secret");
});

test("getOAuthSuccessRedirectUrl defaults to the local dev client", () => {
  const url = getOAuthSuccessRedirectUrl({} as NodeJS.ProcessEnv);
  assert.equal(url, "http://localhost:5002/profile");
});

test("getOAuthSuccessRedirectUrl uses CLIENT_URL when set, stripping trailing slashes", () => {
  const url = getOAuthSuccessRedirectUrl({ CLIENT_URL: "https://ybm.example.com/" } as NodeJS.ProcessEnv);
  assert.equal(url, "https://ybm.example.com/profile");
});

test("isGoogleOAuthConfigured is false when neither credential is set", () => {
  assert.equal(isGoogleOAuthConfigured({} as NodeJS.ProcessEnv), false);
});

test("isGoogleOAuthConfigured is false when only one credential is set", () => {
  assert.equal(
    isGoogleOAuthConfigured({ GOOGLE_CLIENT_ID: "id-only" } as NodeJS.ProcessEnv),
    false
  );
  assert.equal(
    isGoogleOAuthConfigured({ GOOGLE_CLIENT_SECRET: "secret-only" } as NodeJS.ProcessEnv),
    false
  );
});

test("isGoogleOAuthConfigured is true once both credentials are set", () => {
  assert.equal(
    isGoogleOAuthConfigured({
      GOOGLE_CLIENT_ID: "id",
      GOOGLE_CLIENT_SECRET: "secret",
    } as NodeJS.ProcessEnv),
    true
  );
});
