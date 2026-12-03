import { test } from "node:test";
import assert from "node:assert/strict";
import { loginSchema, parsePositiveIntParam, registerSchema } from "./validation";

test("registerSchema accepts a valid email and an 8+ char password", () => {
  const result = registerSchema.safeParse({ email: "Student@Example.com", password: "longenough" });
  assert.equal(result.success, true);
  if (result.success) {
    // email is normalized so lookups are consistent regardless of input case.
    assert.equal(result.data.email, "student@example.com");
  }
});

test("registerSchema rejects a malformed email", () => {
  const result = registerSchema.safeParse({ email: "not-an-email", password: "longenough" });
  assert.equal(result.success, false);
});

test("registerSchema rejects a password shorter than 8 characters", () => {
  const result = registerSchema.safeParse({ email: "student@example.com", password: "short" });
  assert.equal(result.success, false);
});

test("registerSchema rejects missing fields", () => {
  const result = registerSchema.safeParse({});
  assert.equal(result.success, false);
});

test("loginSchema accepts any non-empty password with a valid email", () => {
  const result = loginSchema.safeParse({ email: "student@example.com", password: "x" });
  assert.equal(result.success, true);
});

test("loginSchema rejects an empty password", () => {
  const result = loginSchema.safeParse({ email: "student@example.com", password: "" });
  assert.equal(result.success, false);
});

test("parsePositiveIntParam accepts plain positive integers", () => {
  assert.equal(parsePositiveIntParam("1"), 1);
  assert.equal(parsePositiveIntParam("42"), 42);
});

test("parsePositiveIntParam rejects zero and negative numbers", () => {
  // Serial ids start at 1, so 0 can never be a real row.
  assert.equal(parsePositiveIntParam("0"), null);
  assert.equal(parsePositiveIntParam("-1"), null);
});

test("parsePositiveIntParam rejects non-numeric and malformed input", () => {
  // These are exactly the inputs that used to slip through `Number(req.params.id)`
  // as NaN instead of a clean 400.
  assert.equal(parsePositiveIntParam("abc"), null);
  assert.equal(parsePositiveIntParam(""), null);
  assert.equal(parsePositiveIntParam("1.5"), null);
  assert.equal(parsePositiveIntParam("1e3"), null);
  assert.equal(parsePositiveIntParam(" 1"), null);
  assert.equal(parsePositiveIntParam("1 "), null);
});
