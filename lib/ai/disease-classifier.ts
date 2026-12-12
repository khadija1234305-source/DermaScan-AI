import { getModuleMetadata } from "./model-metadata";
import { executeModuleAnalysis } from "./run-analysis-pipeline";
import type { AnalysisResponsePayload, ModuleMetadata } from "./types";

/**
 * Module A: Comprehensive Skin Disease, Skin Type & Care Solution Analysis
 */
export function getDiseaseModuleMetadata(): ModuleMetadata {
  return getModuleMetadata("disease");
}

export async function analyzeSkinDiseaseImage(
  imageBuffer: Buffer,
  sizeBytes: number,
  userNotes?: string | null
): Promise<AnalysisResponsePayload> {
  return executeModuleAnalysis("disease", imageBuffer, sizeBytes, userNotes);
}
