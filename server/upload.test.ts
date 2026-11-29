import { test } from "node:test";
import assert from "node:assert/strict";
import { generateSafeUploadFilename, isAllowedImageMimeType, buildUploadUrl } from "./upload";

test("isAllowedImageMimeType accepts common image types", () => {
  assert.equal(isAllowedImageMimeType("image/jpeg"), true);
  assert.equal(isAllowedImageMimeType("image/png"), true);
  assert.equal(isAllowedImageMimeType("image/webp"), true);
  assert.equal(isAllowedImageMimeType("image/gif"), true);
});

test("isAllowedImageMimeType rejects non-image and executable types", () => {
  assert.equal(isAllowedImageMimeType("text/html"), false);
  assert.equal(isAllowedImageMimeType("application/javascript"), false);
  assert.equal(isAllowedImageMimeType("application/x-sh"), false);
});

test("generateSafeUploadFilename ignores attacker-controlled names entirely", () => {
  // The function only ever takes a mime type, never the original filename,
  // so path-traversal payloads like "../../server/index.ts" can't reach it.
  const filename = generateSafeUploadFilename("image/png");
  assert.match(filename, /^[0-9a-f-]{36}\.png$/);
  assert.ok(!filename.includes(".."));
  assert.ok(!filename.includes("/"));
});

test("generateSafeUploadFilename produces a different name on each call", () => {
  const first = generateSafeUploadFilename("image/jpeg");
  const second = generateSafeUploadFilename("image/jpeg");
  assert.notEqual(first, second);
});

test("generateSafeUploadFilename rejects unsupported mime types", () => {
  assert.throws(() => generateSafeUploadFilename("application/pdf"));
});

test("buildUploadUrl derives the origin from the request instead of a hardcoded host", () => {
  const url = buildUploadUrl("https", "ybm.example.com", "photo.png");
  assert.equal(url, "https://ybm.example.com/uploads/photo.png");
});

test("buildUploadUrl works for local development hosts too", () => {
  const url = buildUploadUrl("http", "localhost:5002", "photo.png");
  assert.equal(url, "http://localhost:5002/uploads/photo.png");
});
