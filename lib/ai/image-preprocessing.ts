import sharp from "sharp";
import type { ImageQualityMetrics, PreprocessedImageResult } from "./types";

const TARGET_SIZE = 224;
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
 * Validates, strips EXIF/metadata, inspects basic optical quality, and prepares:
 * 1) A sanitized JPEG preview buffer (max 768px) for server-side suitability screening
 * 2) A [1, 3, 224, 224] NCHW Float32Array normalized to [-1, 1] for MobileNetV2 ONNX models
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
      `Extreme aspect ratio (${aspectRatio}:1) may crop critical lesion context during 1:1 resizing.`
    );
  }

  // Strip all EXIF/XMP/IPTC metadata and auto-orient using Sharp pipeline
  const orientedPipeline = sharp(inputBuffer).rotate();

  // Compute channel stats and downsampled grayscale sharpness
  const [stats, grayRaw, sanitizedJpegBuffer, rgb224Raw] = await Promise.all([
    orientedPipeline.clone().removeAlpha().stats(),
    orientedPipeline
      .clone()
      .resize(128, 128, { fit: "inside" })
      .grayscale()
      .raw()
      .toBuffer({ resolveWithObject: true }),
    orientedPipeline
      .clone()
      .resize(768, 768, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 88, mozjpeg: true })
      .toBuffer(),
    orientedPipeline
      .clone()
      .removeAlpha()
      .resize(TARGET_SIZE, TARGET_SIZE, { fit: "cover", position: "centre" })
      .raw()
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

  if (brightnessMean < 22) {
    qualityWarnings.push("Image appears severely under-exposed / too dark for reliable visual inspection.");
  } else if (brightnessMean > 242) {
    qualityWarnings.push("Image appears severely over-exposed / washed out.");
  }

  if (contrastStd < 10) {
    qualityWarnings.push("Image has very low contrast or appears nearly uniform/blank.");
  }

  if (sharpnessProxy < 25) {
    qualityWarnings.push("Image appears blurry or lacks clear surface texture detail.");
  }

  const passesBasicQuality =
    aspectRatio <= MAX_ASPECT_RATIO &&
    brightnessMean >= 22 &&
    brightnessMean <= 242 &&
    contrastStd >= 10 &&
    sharpnessProxy >= 25;

  // Convert HWC uint8 [224, 224, 3] to NCHW float32 [1, 3, 224, 224] in [-1, 1]
  const pixelCount = TARGET_SIZE * TARGET_SIZE;
  const tensorData = new Float32Array(3 * pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    const src = i * 3;
    tensorData[i] = rgb224Raw[src] / 127.5 - 1.0;
    tensorData[pixelCount + i] = rgb224Raw[src + 1] / 127.5 - 1.0;
    tensorData[2 * pixelCount + i] = rgb224Raw[src + 2] / 127.5 - 1.0;
  }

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
    tensorData,
    tensorShape: [1, 3, TARGET_SIZE, TARGET_SIZE],
    quality,
  };
}

/**
 * Converts a [1, 3, H, W] NCHW Float32Array into [1, H, W, 3] NHWC layout
 * for TensorFlow/Keras MobileNetV2 ONNX models exported with channels-last inputs.
 */
export function convertNchwToNhwc(
  nchw: Float32Array,
  height = TARGET_SIZE,
  width = TARGET_SIZE
): Float32Array {
  const pixelCount = height * width;
  const nhwc = new Float32Array(3 * pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    const dst = i * 3;
    nhwc[dst] = nchw[i];
    nhwc[dst + 1] = nchw[pixelCount + i];
    nhwc[dst + 2] = nchw[2 * pixelCount + i];
  }
  return nhwc;
}
