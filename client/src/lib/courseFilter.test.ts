import { test } from "node:test";
import assert from "node:assert/strict";
import { courseMatchesTypeFilter } from "./courseFilter";

test("courseMatchesTypeFilter matches 'all' regardless of course type", () => {
  assert.equal(courseMatchesTypeFilter("IELTS", "all"), true);
  assert.equal(courseMatchesTypeFilter("anything", "all"), true);
});

test("courseMatchesTypeFilter matches against the stored course.type, not a label", () => {
  assert.equal(courseMatchesTypeFilter("IELTS", "ielts"), true);
  assert.equal(courseMatchesTypeFilter("SAT", "sat"), true);
  assert.equal(courseMatchesTypeFilter("General English", "general"), true);
});

test("courseMatchesTypeFilter rejects a course of a different type", () => {
  assert.equal(courseMatchesTypeFilter("SAT", "ielts"), false);
  assert.equal(courseMatchesTypeFilter("General English", "sat"), false);
});

test("courseMatchesTypeFilter does not depend on a translated tab label", () => {
  // Regression test: filtering used to compare course.type against the
  // *translated* tab label (e.g. "Общий английский" in Russian), which
  // never matches the English course.type stored in the database and so
  // silently hid every course under a non-English UI language.
  assert.equal(courseMatchesTypeFilter("General English", "general"), true);
  assert.equal(courseMatchesTypeFilter("Общий английский", "general"), false);
});
