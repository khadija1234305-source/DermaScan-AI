import {
  getClassDefinition,
  getModuleMetadata,
  MEDICAL_DISCLAIMER_TEXT,
} from "./model-metadata";
import type {
  AnalysisModule,
  AnalysisResponsePayload,
  ImageQualityMetrics,
  NvidiaVisionResult,
} from "./types";

export function buildValidatedPredictionResponse(params: {
  requestId: string;
  module: AnalysisModule;
  quality: ImageQualityMetrics;
  nvidiaAnalysis: NvidiaVisionResult;
}): AnalysisResponsePayload {
  const { requestId, module, quality, nvidiaAnalysis } = params;
  const analyzedAt = new Date().toISOString();
  const moduleMetadata = getModuleMetadata(module);

  // 1. Optical quality gate (always enforced)
  if (!quality.passesBasicQuality) {
    return {
      requestId,
      module,
      assessmentStatus: "unable_to_assess",
      predictedCategory: null,
      unableToAssessReason:
        "Image failed baseline optical quality checks: " +
        quality.qualityWarnings.join(" "),
      apiErrorReason: null,
      educationalInfo: null,
      consultationGuidance:
        "Please upload a sharp, evenly lit, unobstructed photograph, or consult a healthcare professional directly for any skin concern.",
      medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
      preprocessingSummary: quality,
      nvidiaAnalysis,
      moduleMetadata,
      analyzedAt,
    };
  }

  // 2. NVIDIA Vision API failure gate (never fabricate predictions on API error)
  if (!nvidiaAnalysis.success) {
    return {
      requestId,
      module,
      assessmentStatus: "api_error",
      predictedCategory: null,
      unableToAssessReason: null,
      apiErrorReason:
        nvidiaAnalysis.errorMessage ??
        "NVIDIA Vision API could not complete image analysis.",
      educationalInfo: null,
      consultationGuidance:
        "Automated image analysis could not be completed due to an API configuration or connectivity error. For any concerning skin symptom or lesion, consult a qualified dermatologist.",
      medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
      preprocessingSummary: quality,
      nvidiaAnalysis,
      moduleMetadata,
      analyzedAt,
    };
  }

  // 3. Unsuitable / "Unable to assess" gate
  const suggested = nvidiaAnalysis.suggestedCategory ?? "Unable to assess";
  if (
    nvidiaAnalysis.imageSuitable === false ||
    suggested.toLowerCase() === "unable to assess"
  ) {
    return {
      requestId,
      module,
      assessmentStatus: "unable_to_assess",
      predictedCategory: null,
      unableToAssessReason:
        nvidiaAnalysis.reasoningSummary ??
        "The uploaded image could not be reliably mapped to one of this module's educational categories.",
      apiErrorReason: null,
      educationalInfo: getClassDefinition(module, "Unable to assess"),
      consultationGuidance:
        module === "lesion"
          ? "Please upload a focused close-up lesion image, or have any concerning mole or pigmented spot evaluated in person by a board-certified dermatologist using dermoscopy."
          : "Please upload a clear, well-lit photograph focused on the visible skin region, or consult a dermatologist for in-person evaluation.",
      medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
      preprocessingSummary: quality,
      nvidiaAnalysis,
      moduleMetadata,
      analyzedAt,
    };
  }

  // 4. Valid educational visual match from NVIDIA Vision API
  const classInfo = getClassDefinition(module, suggested);

  return {
    requestId,
    module,
    assessmentStatus: "assessed",
    predictedCategory: {
      code: classInfo?.code ?? suggested,
      label: classInfo?.label ?? suggested,
    },
    unableToAssessReason: null,
    apiErrorReason: null,
    educationalInfo: classInfo,
    consultationGuidance:
      classInfo?.consultationGuidance ??
      "Consult a board-certified dermatologist for any persistent, changing, or concerning skin finding.",
    medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
    preprocessingSummary: quality,
    nvidiaAnalysis,
    moduleMetadata,
    analyzedAt,
  };
}
