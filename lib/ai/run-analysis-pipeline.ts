import { randomUUID } from "node:crypto";
import { preprocessSkinImage } from "./image-preprocessing";
import { screenImageWithNvidia } from "./nvidia-client";
import { runClassifierInference } from "./onnx-runner";
import { buildValidatedPredictionResponse } from "./prediction-validator";
import type { AnalysisModule, AnalysisResponsePayload, ImageScreeningResult } from "./types";

/**
 * Shared server-side analysis pipeline parameterized by classification module.
 * Executes: Sharp preprocessing -> NVIDIA VLM suitability gate -> ONNX/external inference -> Validation.
 * Never persists user images to disk.
 */
export async function executeModuleAnalysis(
  module: AnalysisModule,
  imageBuffer: Buffer,
  sizeBytes: number
): Promise<AnalysisResponsePayload> {
  const requestId = randomUUID();
  const preprocessed = await preprocessSkinImage(imageBuffer, sizeBytes);

  const skippedDueToQuality: ImageScreeningResult = {
    performed: false,
    provider: "skipped",
    modelUsed: null,
    errorCode: null,
    isSkinOrLesionVisible: null,
    appearsDermoscopic: null,
    imageDomain: "not_checked",
    suitableForModule: null,
    qualityIssues: preprocessed.quality.qualityWarnings,
    visualObservation: null,
    reason: "Skipped remote suitability screening because local Sharp optical quality checks failed.",
    latencyMs: null,
  };

  const [screening, inference] = await Promise.all([
    preprocessed.quality.passesBasicQuality
      ? screenImageWithNvidia(preprocessed.sanitizedJpegBuffer, module)
      : Promise.resolve(skippedDueToQuality),
    preprocessed.quality.passesBasicQuality
      ? runClassifierInference(module, preprocessed.tensorData, preprocessed.tensorShape)
      : Promise.resolve({
          available: false,
          availabilityStatus: "model_not_loaded" as const,
          rawScores: null,
          scoresAreProbabilities: false,
          unavailableReason: null,
        }),
  ]);

  return buildValidatedPredictionResponse({
    requestId,
    module,
    quality: preprocessed.quality,
    screening,
    inference,
  });
}
