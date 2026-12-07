import { getModelMetadata } from "./model-metadata";
import { getModuleAvailability } from "./onnx-runner";
import { executeModuleAnalysis } from "./run-analysis-pipeline";
import type { AnalysisResponsePayload, ClassifierModelMetadata } from "./types";

/**
 * Module A: Independent Skin Disease Classifier
 * Target classes: Acne, Eczema, Psoriasis, Rosacea, Unclassified
 */
export function getDiseaseModuleMetadata(): ClassifierModelMetadata {
  const availability = getModuleAvailability("disease");
  const status =
    availability.status === "ready_local_onnx"
      ? "onnx_weights_loaded"
      : availability.status === "ready_external_service"
      ? "external_inference_configured"
      : "awaiting_trained_weights";

  return getModelMetadata("disease", status);
}

export async function analyzeSkinDiseaseImage(
  imageBuffer: Buffer,
  sizeBytes: number
): Promise<AnalysisResponsePayload> {
  return executeModuleAnalysis("disease", imageBuffer, sizeBytes);
}
