import { randomUUID } from "node:crypto";
import { preprocessSkinImage } from "./image-preprocessing";
import { analyzeSkinImageWithNvidia } from "./nvidia-client";
import { buildValidatedPredictionResponse } from "./prediction-validator";
import type { AnalysisModule, AnalysisResponsePayload, NvidiaVisionResult } from "./types";

/**
 * Shared server-side analysis pipeline parameterized by module.
 * Executes: Sharp preprocessing & EXIF removal -> Server-side NVIDIA Vision API -> Validation.
 * Never persists user images to disk.
 */
export async function executeModuleAnalysis(
  module: AnalysisModule,
  imageBuffer: Buffer,
  sizeBytes: number
): Promise<AnalysisResponsePayload> {
  const requestId = randomUUID();
  const preprocessed = await preprocessSkinImage(imageBuffer, sizeBytes);

  const nvidiaAnalysis: NvidiaVisionResult = preprocessed.quality.passesBasicQuality
    ? await analyzeSkinImageWithNvidia(preprocessed.sanitizedJpegBuffer, module)
    : {
        success: false,
        modelUsed: null,
        errorCode: null,
        errorMessage: null,
        imageSuitable: false,
        appearsDermoscopic: null,
        imageDomain: "unclear",
        suggestedCategory: "Unable to assess",
        visualObservations: [],
        reasoningSummary:
          "Skipped NVIDIA Vision API call because local Sharp optical quality checks failed.",
        qualityIssues: preprocessed.quality.qualityWarnings,
        latencyMs: null,
      };

  return buildValidatedPredictionResponse({
    requestId,
    module,
    quality: preprocessed.quality,
    nvidiaAnalysis,
  });
}
