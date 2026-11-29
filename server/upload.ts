// server/upload.ts
import crypto from "crypto";

// Only these extensions are accepted for profile photo uploads.
const ALLOWED_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export function isAllowedImageMimeType(mimetype: string): boolean {
  return Object.prototype.hasOwnProperty.call(ALLOWED_EXTENSIONS, mimetype);
}

/**
 * Builds a random, collision-free filename for an uploaded photo.
 *
 * The caller-supplied original filename must never be used directly to build
 * a filesystem path: it can contain path separators or "..", letting a
 * client write files outside the uploads directory. The extension is
 * derived solely from the validated MIME type, not from the original name.
 */
export function generateSafeUploadFilename(mimetype: string): string {
  const extension = ALLOWED_EXTENSIONS[mimetype];
  if (!extension) {
    throw new Error(`Unsupported mime type: ${mimetype}`);
  }
  return `${crypto.randomUUID()}${extension}`;
}

/**
 * Builds the public URL for a file under /uploads, using the protocol and
 * host of the incoming request rather than a hardcoded origin. Uploads are
 * served by this same Express process (see "/uploads" in server/index.ts),
 * so a fixed "http://localhost:<port>" would point at the wrong place as
 * soon as the app runs anywhere other than a developer's own machine.
 */
export function buildUploadUrl(protocol: string, host: string, filename: string): string {
  return `${protocol}://${host}/uploads/${filename}`;
}
