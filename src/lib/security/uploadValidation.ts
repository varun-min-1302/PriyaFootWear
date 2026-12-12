import { randomUUID } from "crypto";

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_MIME_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
} as const;

export type AllowedImageMimeType = keyof typeof ALLOWED_IMAGE_MIME_TYPES;

export interface ValidatedUpload {
  mimeType: AllowedImageMimeType;
  extension: string;
  storagePath: string;
  buffer: Buffer;
}

/**
 * Checks raw magic bytes of an image buffer to verify it actually matches
 * one of the supported raster formats (JPEG, PNG, WebP, or AVIF).
 * Rejects SVG, HTML, scripts, and disguised payloads.
 */
export function detectRasterImageSignature(buffer: Buffer): AllowedImageMimeType | null {
  if (!buffer || buffer.length < 12) {
    return null;
  }

  // Reject text-based markup/scripts disguised with image extensions or headers
  const headText = buffer.subarray(0, Math.min(buffer.length, 256)).toString("utf8").trimStart().toLowerCase();
  if (
    headText.startsWith("<svg") ||
    headText.startsWith("<?xml") ||
    headText.startsWith("<!doctype") ||
    headText.startsWith("<html") ||
    headText.startsWith("<script")
  ) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ISO BMFF box with "ftyp" at offset 4 and avif/avis/mif1 brand
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis" || brand === "mif1") {
      return "image/avif";
    }
  }

  return null;
}

/**
 * Validates uploaded image MIME type, size, and binary file signature, and
 * generates a server-controlled storage path (ignoring any client path/name).
 */
export function validateImageUpload(
  claimedMimeType: string,
  buffer: Buffer
): ValidatedUpload {
  const normalizedMime = claimedMimeType.trim().toLowerCase();

  if (!(normalizedMime in ALLOWED_IMAGE_MIME_TYPES)) {
    throw new Error(
      "Unsupported file type. Only JPEG, PNG, WebP, and AVIF raster images are allowed."
    );
  }

  if (!buffer || buffer.length === 0) {
    throw new Error("Uploaded file is empty.");
  }

  if (buffer.length > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error("Image exceeds the 5 MB maximum upload size.");
  }

  const detectedMime = detectRasterImageSignature(buffer);
  if (!detectedMime || detectedMime !== normalizedMime) {
    throw new Error(
      "Invalid image file signature. File contents do not match the declared raster image format."
    );
  }

  const extension = ALLOWED_IMAGE_MIME_TYPES[detectedMime];
  const storagePath = `public/${Date.now()}-${randomUUID()}.${extension}`;

  return {
    mimeType: detectedMime,
    extension,
    storagePath,
    buffer,
  };
}
