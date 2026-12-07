import {
  getClassDefinition,
  getModelMetadata,
  MEDICAL_DISCLAIMER_TEXT,
} from "./model-metadata";
import type {
  AnalysisModule,
  AnalysisResponsePayload,
  ClassScoreCandidate,
  ImageQualityMetrics,
  ImageScreeningResult,
} from "./types";
import type { InferenceBackendResult } from "./onnx-runner";

const MIN_TOP_SCORE = 0.45;
const MAX_NORMALIZED_ENTROPY = 0.88;

function looksLikeProbabilityDistribution(scores: number[]): boolean {
  if (scores.length === 0) return false;
  let sum = 0;
  for (const s of scores) {
    if (s < 0 || s > 1) return false;
    sum += s;
  }
  return Math.abs(sum - 1.0) < 1e-3;
}

function softmax(logits: number[]): number[] {
  const maxLogit = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - maxLogit));
  const sum = exps.reduce((acc, v) => acc + v, 0);
  if (!Number.isFinite(sum) || sum <= 0) {
    return logits.map(() => 0);
  }
  return exps.map((v) => v / sum);
}

function normalizedEntropy(probs: number[]): number {
  const n = probs.length;
  if (n <= 1) return 0;
  let h = 0;
  for (const p of probs) {
    if (p > 1e-12) {
      h -= p * Math.log(p);
    }
  }
  return h / Math.log(n);
}

export function buildValidatedPredictionResponse(params: {
  requestId: string;
  module: AnalysisModule;
  quality: ImageQualityMetrics;
  screening: ImageScreeningResult;
  inference: InferenceBackendResult;
}): AnalysisResponsePayload {
  const { requestId, module, quality, screening, inference } = params;
  const analyzedAt = new Date().toISOString();

  const trainingStatus =
    inference.availabilityStatus === "ready_local_onnx"
      ? "onnx_weights_loaded"
      : inference.availabilityStatus === "ready_external_service"
      ? "external_inference_configured"
      : "awaiting_trained_weights";

  const modelMetadata = getModelMetadata(module, trainingStatus);

  // 1. Optical quality gate (always enforced)
  if (!quality.passesBasicQuality) {
    return {
      requestId,
      module,
      assessmentStatus: "unable_to_assess",
      moduleAvailability: inference.availabilityStatus,
      predictedClass: null,
      modelScore: null,
      scoreLabel: "Model Output Score (Not Clinical Probability)",
      topCandidates: [],
      unableToAssessReason:
        "Image failed baseline optical quality checks: " +
        quality.qualityWarnings.join(" "),
      modelUnavailableReason: null,
      educationalInfo: null,
      consultationGuidance:
        "Please upload a sharp, evenly lit, unobstructed photograph, or consult a healthcare professional directly for any skin concern.",
      medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
      preprocessingSummary: quality,
      screening,
      modelMetadata,
      analyzedAt,
    };
  }

  // 2. Domain suitability gate from NVIDIA VLM (e.g., non-skin photo or ordinary smartphone photo sent to HAM10000)
  if (screening.performed && screening.suitableForModule === false) {
    const domainDetail =
      module === "lesion" && screening.appearsDermoscopic === false
        ? "HAM10000 requires magnified dermoscopic images and must not be evaluated on ordinary smartphone skin photographs. "
        : "";

    return {
      requestId,
      module,
      assessmentStatus: "unable_to_assess",
      moduleAvailability: inference.availabilityStatus,
      predictedClass: null,
      modelScore: null,
      scoreLabel: "Model Output Score (Not Clinical Probability)",
      topCandidates: [],
      unableToAssessReason: `${domainDetail}${screening.reason}`,
      modelUnavailableReason: null,
      educationalInfo: null,
      consultationGuidance:
        module === "lesion"
          ? "Module B accepts dermoscopic images only. If you have a concerning skin lesion photographed on a phone, please have it examined in person by a dermatologist using a dermatoscope."
          : "Please upload a clear, well-lit photograph focused on the visible skin region, or seek direct clinical evaluation.",
      medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
      preprocessingSummary: quality,
      screening,
      modelMetadata,
      analyzedAt,
    };
  }

  // 3. Model availability gate (never fabricate predictions if ONNX weights are missing)
  if (!inference.available || !inference.rawScores) {
    return {
      requestId,
      module,
      assessmentStatus: "model_unavailable",
      moduleAvailability: inference.availabilityStatus,
      predictedClass: null,
      modelScore: null,
      scoreLabel: "Model Output Score (Not Clinical Probability)",
      topCandidates: [],
      unableToAssessReason: null,
      modelUnavailableReason:
        inference.unavailableReason ??
        "Classification model weights are not loaded in this environment.",
      educationalInfo: null,
      consultationGuidance:
        "This academic module is awaiting trained MobileNetV2 ONNX weights. For any skin symptom or lesion concern, consult a licensed dermatologist.",
      medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
      preprocessingSummary: quality,
      screening,
      modelMetadata,
      analyzedAt,
    };
  }

  // 4. Validate raw vector length and numeric integrity
  const expectedClasses = modelMetadata.classes;
  if (
    inference.rawScores.length !== expectedClasses.length ||
    inference.rawScores.some((v) => !Number.isFinite(v))
  ) {
    return {
      requestId,
      module,
      assessmentStatus: "model_unavailable",
      moduleAvailability: "model_not_loaded",
      predictedClass: null,
      modelScore: null,
      scoreLabel: "Model Output Score (Not Clinical Probability)",
      topCandidates: [],
      unableToAssessReason: null,
      modelUnavailableReason: `Model output shape mismatch: expected ${expectedClasses.length} finite scores, received ${inference.rawScores.length}.`,
      educationalInfo: null,
      consultationGuidance:
        "Model output validation failed; please consult a qualified healthcare professional for skin evaluation.",
      medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
      preprocessingSummary: quality,
      screening,
      modelMetadata,
      analyzedAt,
    };
  }

  const alreadyProbabilities =
    inference.scoresAreProbabilities || looksLikeProbabilityDistribution(inference.rawScores);

  const normalizedScores = alreadyProbabilities
    ? inference.rawScores
    : softmax(inference.rawScores);

  const ranked: ClassScoreCandidate[] = expectedClasses
    .map((cls, idx) => ({
      code: cls.code,
      label: cls.label,
      modelScore: Number(normalizedScores[idx].toFixed(4)),
    }))
    .sort((a, b) => b.modelScore - a.modelScore);

  const top = ranked[0];
  const entropy = normalizedEntropy(normalizedScores);

  // 5. Ambiguity / out-of-distribution rejection gate -> "Unable to Assess"
  if (!top || top.modelScore < MIN_TOP_SCORE || entropy > MAX_NORMALIZED_ENTROPY) {
    return {
      requestId,
      module,
      assessmentStatus: "unable_to_assess",
      moduleAvailability: inference.availabilityStatus,
      predictedClass: null,
      modelScore: top ? top.modelScore : null,
      scoreLabel: "Raw Softmax Model Score (Not Clinical Probability)",
      topCandidates: ranked.slice(0, 3),
      unableToAssessReason:
        "Model output distribution is too uncertain (high entropy or low top score) to assign an educational category reliably.",
      modelUnavailableReason: null,
      educationalInfo: null,
      consultationGuidance:
        "Because the visual pattern could not be cleanly mapped to an educational category, consult a dermatologist for an accurate in-person assessment.",
      medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
      preprocessingSummary: quality,
      screening,
      modelMetadata,
      analyzedAt,
    };
  }

  const classInfo = getClassDefinition(module, top.code);

  return {
    requestId,
    module,
    assessmentStatus: "classified",
    moduleAvailability: inference.availabilityStatus,
    predictedClass: {
      code: top.code,
      label: top.label,
    },
    modelScore: top.modelScore,
    scoreLabel: "Raw Softmax Model Score (Not Clinical Probability)",
    topCandidates: ranked.slice(0, 4),
    unableToAssessReason: null,
    modelUnavailableReason: null,
    educationalInfo: classInfo,
    consultationGuidance:
      classInfo?.consultationGuidance ??
      "Consult a board-certified dermatologist for any persistent, changing, or concerning skin finding.",
    medicalDisclaimer: MEDICAL_DISCLAIMER_TEXT,
    preprocessingSummary: quality,
    screening,
    modelMetadata,
    analyzedAt,
  };
}
