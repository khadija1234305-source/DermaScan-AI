import sharp from "sharp";
import type { ImageQualityMetrics, PreprocessedImageResult } from "./types";

const MIN_DIMENSION_PX = 128;
const MAX_ASPECT_RATIO = 3.5;

export class ImagePreprocessingError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 400, code = "PREPROCESSING_ERROR") {
    super(message);
    this.name = "ImagePreprocessingError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Computes a fast Laplacian-like edge sharpness proxy on a downsampled grayscale buffer.
 * Low values indicate solid colors, heavy motion blur, or out-of-focus uploads.
 */
function computeSharpnessProxy(gray: Uint8Array, width: number, height: number): number {
  if (width < 3 || height < 3) return 0;
  let sumSq = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y++) {
    const rowOffset = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = rowOffset + x;
      const laplacian =
        4 * gray[idx] -
        gray[idx - 1] -
        gray[idx + 1] -
        gray[idx - width] -
        gray[idx + width];
      sumSq += laplacian * laplacian;
      count++;
    }
  }

  return count > 0 ? Number((sumSq / count).toFixed(2)) : 0;
}

/**
 * Validates, strips EXIF/metadata, inspects basic optical quality, and produces
 * a sanitized JPEG buffer (max 1024px) for secure server-side Vision API analysis.
 */
export async function preprocessSkinImage(
  inputBuffer: Buffer,
  sizeBytes: number
): Promise<PreprocessedImageResult> {
  let metadata: sharp.Metadata;
  try {
    metadata = await sharp(inputBuffer, { failOn: "error" }).metadata();
  } catch {
    throw new ImagePreprocessingError(
      "Unable to decode image file. The image may be corrupted or malformed.",
      400,
      "CORRUPT_IMAGE"
    );
  }

  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  const format = metadata.format ?? "unknown";

  if (width < MIN_DIMENSION_PX || height < MIN_DIMENSION_PX) {
    throw new ImagePreprocessingError(
      `Image resolution (${width}x${height}) is too small. Minimum required dimension is ${MIN_DIMENSION_PX}x${MIN_DIMENSION_PX} px.`,
      422,
      "RESOLUTION_TOO_LOW"
    );
  }

  const aspectRatio = Number((Math.max(width, height) / Math.min(width, height)).toFixed(2));
  const qualityWarnings: string[] = [];
  if (aspectRatio > MAX_ASPECT_RATIO) {
    qualityWarnings.push(
      `Extreme aspect ratio (${aspectRatio}:1) may obscure surrounding skin context.`
    );
  }

  // Strip all EXIF/XMP/IPTC metadata and auto-orient using Sharp pipeline
  const orientedPipeline = sharp(inputBuffer).rotate();

  const [stats, grayRaw, sanitizedJpegBuffer] = await Promise.all([
    orientedPipeline.clone().removeAlpha().stats(),
    orientedPipeline
      .clone()
      .resize(128, 128, { fit: "inside" })
      .grayscale()
      .raw()
      .toBuffer({ resolveWithObject: true }),
    orientedPipeline
      .clone()
      .resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer(),
  ]);

  const channelMeans = stats.channels.slice(0, 3).map((c) => c.mean);
  const channelStds = stats.channels.slice(0, 3).map((c) => c.stdev);
  const brightnessMean = Number(
    (channelMeans.reduce((a, b) => a + b, 0) / Math.max(1, channelMeans.length)).toFixed(2)
  );
  const contrastStd = Number(
    (channelStds.reduce((a, b) => a + b, 0) / Math.max(1, channelStds.length)).toFixed(2)
  );
  const sharpnessProxy = computeSharpnessProxy(
    new Uint8Array(grayRaw.data),
    grayRaw.info.width,
    grayRaw.info.height
  );

  if (brightnessMean < 20) {
    qualityWarnings.push("Image appears quite dark; brighter indirect lighting may improve visual clarity.");
  } else if (brightnessMean > 245) {
    qualityWarnings.push("Image appears very bright / washed out.");
  }

  if (contrastStd < 8) {
    qualityWarnings.push("Image has very low contrast or appears nearly uniform/blank.");
  }

  if (sharpnessProxy < 15) {
    qualityWarnings.push("Image appears soft-focus; a closer, well-lit photo can reveal finer skin texture.");
  }

  // Only block truly blank, solid-color, or extreme-strip uploads from reaching Vision API;
  // smooth or softly lit skin photos should still be analyzed by the multimodal AI.
  const passesBasicQuality =
    aspectRatio <= 5 &&
    brightnessMean >= 5 &&
    brightnessMean <= 253 &&
    contrastStd >= 2;

  const quality: ImageQualityMetrics = {
    width,
    height,
    format,
    sizeBytes,
    aspectRatio,
    brightnessMean,
    contrastStd,
    sharpnessProxy,
    exifStripped: true,
    passesBasicQuality,
    qualityWarnings,
  };

  return {
    sanitizedJpegBuffer,
    quality,
  };
}
