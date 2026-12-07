const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export interface ValidatedUpload {
  buffer: Buffer;
  mimeType: string;
  sizeBytes: number;
}

export class UploadValidationError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 400, code = "INVALID_UPLOAD") {
    super(message);
    this.name = "UploadValidationError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function getMaxUploadBytes(): number {
  const parsed = Number.parseInt(process.env.MAX_UPLOAD_BYTES ?? "4194304", 10);
  if (!Number.isFinite(parsed) || parsed < 102400) {
    return 4 * 1024 * 1024; // 4 MB default (safe within Vercel 4.5 MB request limit)
  }
  return Math.min(parsed, 10 * 1024 * 1024);
}

function detectImageMagicBytes(buf: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export async function validateUploadedImageFile(
  fileEntry: FormDataEntryValue | null
): Promise<ValidatedUpload> {
  if (!fileEntry || typeof fileEntry === "string") {
    throw new UploadValidationError(
      "No image file was provided under the 'image' form field.",
      400,
      "MISSING_IMAGE"
    );
  }

  const maxBytes = getMaxUploadBytes();
  if (fileEntry.size === 0) {
    throw new UploadValidationError("The uploaded file is empty.", 400, "EMPTY_FILE");
  }

  if (fileEntry.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(1);
    throw new UploadValidationError(
      `Image file exceeds the maximum allowed size of ${maxMb} MB.`,
      413,
      "FILE_TOO_LARGE"
    );
  }

  const declaredMime = (fileEntry.type || "").toLowerCase();
  if (declaredMime && !ALLOWED_MIME_TYPES.has(declaredMime)) {
    throw new UploadValidationError(
      "Unsupported file type. Please upload a JPEG, PNG, or WebP image.",
      415,
      "UNSUPPORTED_MEDIA_TYPE"
    );
  }

  const arrayBuffer = await fileEntry.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length > maxBytes) {
    throw new UploadValidationError(
      "Decoded image buffer exceeds maximum allowed upload size.",
      413,
      "FILE_TOO_LARGE"
    );
  }

  const detectedMime = detectImageMagicBytes(buffer);
  if (!detectedMime) {
    throw new UploadValidationError(
      "File signature does not match a valid JPEG, PNG, or WebP image.",
      415,
      "INVALID_IMAGE_SIGNATURE"
    );
  }

  return {
    buffer,
    mimeType: detectedMime,
    sizeBytes: buffer.length,
  };
}
