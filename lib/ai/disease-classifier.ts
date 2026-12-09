import { getModuleMetadata } from "./model-metadata";
import { executeModuleAnalysis } from "./run-analysis-pipeline";
import type { AnalysisResponsePayload, ModuleMetadata } from "./types";

/**
 * Module A: Skin Disease Visual Analysis
 * Target categories: Acne, Eczema, Psoriasis, Rosacea, Unable to assess
 */
export function getDiseaseModuleMetadata(): ModuleMetadata {
  return getModuleMetadata("disease");
}

export async function analyzeSkinDiseaseImage(
  imageBuffer: Buffer,
  sizeBytes: number
): Promise<AnalysisResponsePayload> {
  return executeModuleAnalysis("disease", imageBuffer, sizeBytes);
}
