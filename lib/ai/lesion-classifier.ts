import { getModelMetadata } from "./model-metadata";
import { getModuleAvailability } from "./onnx-runner";
import { executeModuleAnalysis } from "./run-analysis-pipeline";
import type { AnalysisResponsePayload, ClassifierModelMetadata } from "./types";

/**
 * Module B: Independent HAM10000 Dermoscopic Skin Lesion Classifier
 * Target classes: MEL, NV, BCC, AKIEC, BKL, DF, VASC
 * Strictly intended for dermoscopic images (not ordinary smartphone photography).
 */
export function getLesionModuleMetadata(): ClassifierModelMetadata {
  const availability = getModuleAvailability("lesion");
  const status =
    availability.status === "ready_local_onnx"
      ? "onnx_weights_loaded"
      : availability.status === "ready_external_service"
      ? "external_inference_configured"
      : "awaiting_trained_weights";

  return getModelMetadata("lesion", status);
}

export async function analyzeSkinLesionImage(
  imageBuffer: Buffer,
  sizeBytes: number
): Promise<AnalysisResponsePayload> {
  return executeModuleAnalysis("lesion", imageBuffer, sizeBytes);
}
