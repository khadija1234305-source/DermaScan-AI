import { getModuleMetadata } from "./model-metadata";
import { executeModuleAnalysis } from "./run-analysis-pipeline";
import type { AnalysisResponsePayload, ModuleMetadata } from "./types";

/**
 * Module B: Skin Lesion Visual Analysis
 * Target categories: MEL, NV, BCC, AKIEC, BKL, DF, VASC (+ Unable to assess)
 */
export function getLesionModuleMetadata(): ModuleMetadata {
  return getModuleMetadata("lesion");
}

export async function analyzeSkinLesionImage(
  imageBuffer: Buffer,
  sizeBytes: number,
  userNotes?: string | null
): Promise<AnalysisResponsePayload> {
  return executeModuleAnalysis("lesion", imageBuffer, sizeBytes, userNotes);
}
