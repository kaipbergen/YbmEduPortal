import { test } from "node:test";
import assert from "node:assert/strict";
import { materialMatchesCategoryFilter } from "./materialFilter";

test("materialMatchesCategoryFilter matches against the stored material.type", () => {
  assert.equal(materialMatchesCategoryFilter("IELTS Reading", "ieltsReading"), true);
  assert.equal(materialMatchesCategoryFilter("SAT Math", "satMath"), true);
  assert.equal(materialMatchesCategoryFilter("Vocabulary", "vocabulary"), true);
});

test("materialMatchesCategoryFilter rejects a material of a different category", () => {
  assert.equal(materialMatchesCategoryFilter("SAT Math", "grammar"), false);
  assert.equal(materialMatchesCategoryFilter("IELTS Reading", "ieltsWriting"), false);
});

test("materialMatchesCategoryFilter does not depend on a translated category label", () => {
  // Regression test for the same class of bug already fixed in
  // courseFilter.test.ts: filtering must key off the stable material.type
  // value stored in the database, not a UI label that changes per language.
  assert.equal(materialMatchesCategoryFilter("Grammar", "grammar"), true);
  assert.equal(materialMatchesCategoryFilter("Грамматика", "grammar"), false);
});

test("materialMatchesCategoryFilter is an exact match, not a substring match", () => {
  assert.equal(materialMatchesCategoryFilter("IELTS Reading Extra", "ieltsReading"), false);
});
