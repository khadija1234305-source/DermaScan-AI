import { randomUUID } from "node:crypto";
import { preprocessSkinImage } from "./image-preprocessing";
import { screenImageWithNvidia } from "./nvidia-client";
import { runClassifierInference } from "./onnx-runner";
import { buildValidatedPredictionResponse } from "./prediction-validator";
import type { AnalysisModule, AnalysisResponsePayload } from "./types";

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

  const [screening, inference] = await Promise.all([
    screenImageWithNvidia(preprocessed.sanitizedJpegBuffer, module),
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
