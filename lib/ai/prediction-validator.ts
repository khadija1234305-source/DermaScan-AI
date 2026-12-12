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
  SkinCarePlan,
} from "./types";

export function buildValidatedPredictionResponse(params: {
  requestId: string;
  module: AnalysisModule;
  quality: ImageQualityMetrics;
  nvidiaAnalysis: NvidiaVisionResult;
  userNotes?: string | null;
}): AnalysisResponsePayload {
  const { requestId, module, quality, nvidiaAnalysis, userNotes = null } = params;
  const analyzedAt = new Date().toISOString();
  const moduleMetadata = getModuleMetadata(module);

  // 1. Optical quality gate (blocks only blank/corrupt/extreme uploads)
  if (!quality.passesBasicQuality) {
    return {
      requestId,
      module,
      assessmentStatus: "unable_to_assess",
      predictedCategory: null,
      carePlan: null,
      userNotes,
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
      carePlan: null,
      userNotes,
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
    suggested.toLowerCase() === "unable to assess" ||
    nvidiaAnalysis.skinStatus === "unable_to_assess"
  ) {
    const unableInfo = getClassDefinition(module, "Unable to assess");
    return {
      requestId,
      module,
      assessmentStatus: "unable_to_assess",
      predictedCategory: null,
      carePlan:
        nvidiaAnalysis.recommendedSolutions.length > 0
          ? {
              skinStatus: "unable_to_assess",
              detectedCondition: nvidiaAnalysis.detectedCondition || "Unable to Assess",
              skinType: nvidiaAnalysis.skinType || "Unknown",
              severity: nvidiaAnalysis.severity || "Unknown",
              possibleConditions: nvidiaAnalysis.possibleConditions,
              recommendedSolutions: nvidiaAnalysis.recommendedSolutions,
              helpfulIngredients: nvidiaAnalysis.helpfulIngredients,
              thingsToAvoid: nvidiaAnalysis.thingsToAvoid,
              whenToSeeDoctor:
                nvidiaAnalysis.whenToSeeDoctor ||
                unableInfo?.consultationGuidance ||
                "Consult a board-certified dermatologist for in-person skin evaluation.",
            }
          : null,
      userNotes,
      unableToAssessReason:
        nvidiaAnalysis.reasoningSummary ??
        "The uploaded image could not be reliably assessed as human skin.",
      apiErrorReason: null,
      educationalInfo: unableInfo,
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

  // 4. Valid skin analysis match from NVIDIA Vision API
  const detectedCondition =
    nvidiaAnalysis.detectedCondition?.trim() || suggested;
  const classInfo =
    getClassDefinition(module, suggested) ??
    getClassDefinition(module, detectedCondition);

  const skinStatus =
    nvidiaAnalysis.skinStatus ??
    (suggested.toLowerCase().includes("healthy") ? "healthy" : "issue_detected");

  const carePlan: SkinCarePlan = {
    skinStatus,
    detectedCondition,
    skinType: nvidiaAnalysis.skinType || "Not specified",
    severity: nvidiaAnalysis.severity || (skinStatus === "healthy" ? "None" : "Mild"),
    possibleConditions:
      nvidiaAnalysis.possibleConditions.length > 0
        ? nvidiaAnalysis.possibleConditions
        : classInfo
        ? [classInfo.code, ...classInfo.differentialConsiderations].slice(0, 4)
        : [detectedCondition],
    recommendedSolutions:
      nvidiaAnalysis.recommendedSolutions.length > 0
        ? nvidiaAnalysis.recommendedSolutions
        : classInfo?.careSolutions ?? [
            "Cleanse gently with a fragrance-free, non-stripping cleanser and lukewarm water.",
            "Apply a gentle ceramide or glycerin moisturizer daily to support the skin barrier.",
            "Use broad-spectrum SPF 30+ sunscreen each morning on exposed skin.",
          ],
    helpfulIngredients:
      nvidiaAnalysis.helpfulIngredients.length > 0
        ? nvidiaAnalysis.helpfulIngredients
        : classInfo?.helpfulIngredients ?? ["Ceramides", "Glycerin", "Niacinamide"],
    thingsToAvoid:
      nvidiaAnalysis.thingsToAvoid.length > 0
        ? nvidiaAnalysis.thingsToAvoid
        : classInfo?.thingsToAvoid ?? ["Harsh fragrances", "Abrasive scrubs", "Hot water"],
    whenToSeeDoctor:
      nvidiaAnalysis.whenToSeeDoctor ||
      classInfo?.consultationGuidance ||
      "Consult a board-certified dermatologist for any persistent, worsening, painful, or changing skin finding.",
  };

  return {
    requestId,
    module,
    assessmentStatus: "assessed",
    predictedCategory: {
      code: classInfo?.code ?? suggested,
      label: detectedCondition,
    },
    carePlan,
    userNotes,
    unableToAssessReason: null,
    apiErrorReason: null,
    educationalInfo: classInfo,
    consultationGuidance: carePlan.whenToSeeDoctor,
    medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
    preprocessingSummary: quality,
    nvidiaAnalysis,
    moduleMetadata,
    analyzedAt,
  };
}
