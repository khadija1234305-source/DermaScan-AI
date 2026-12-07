export type AnalysisModule = "disease" | "lesion";

export type ModuleAvailabilityStatus =
  | "ready_local_onnx"
  | "ready_external_service"
  | "model_not_loaded";

export type AssessmentStatus =
  | "classified"
  | "unable_to_assess"
  | "model_unavailable";

export type UrgencyGuidanceLevel =
  | "informational"
  | "routine_dermatology"
  | "prompt_dermatology";

export interface ClassDefinition {
  code: string;
  label: string;
  shortDescription: string;
  educationalOverview: string;
  typicalVisualFeatures: string[];
  differentialConsiderations: string[];
  consultationGuidance: string;
  urgencyLevel: UrgencyGuidanceLevel;
}

export interface ClassifierModelMetadata {
  module: AnalysisModule;
  displayName: string;
  architecture: string;
  inputShape: [number, number, number, number];
  tensorLayout: "NCHW";
  normalization: "mobilenet_v2_minus1_to_1";
  datasetName: string;
  datasetCitation: string;
  datasetDomainNote: string;
  supportedImageDomain: "clinical_skin_photo" | "dermoscopic_only";
  isClinicallyValidated: false;
  trainingStatus:
    | "awaiting_trained_weights"
    | "onnx_weights_loaded"
    | "external_inference_configured";
  evaluationMetrics: {
    validationProtocol: string;
    macroF1: number | null;
    balancedAccuracy: number | null;
    notes: string;
  };
  classes: ClassDefinition[];
}

export interface ImageQualityMetrics {
  width: number;
  height: number;
  format: string;
  sizeBytes: number;
  aspectRatio: number;
  brightnessMean: number;
  contrastStd: number;
  sharpnessProxy: number;
  exifStripped: true;
  passesBasicQuality: boolean;
  qualityWarnings: string[];
}

export interface PreprocessedImageResult {
  sanitizedJpegBuffer: Buffer;
  tensorData: Float32Array;
  tensorShape: [1, 3, 224, 224];
  quality: ImageQualityMetrics;
}

export interface ImageScreeningResult {
  performed: boolean;
  provider: "nvidia_nim" | "skipped";
  modelUsed: string | null;
  errorCode: "MISSING_KEY" | "INVALID_KEY_FORMAT" | "HTTP_ERROR" | "TIMEOUT" | "PARSE_ERROR" | null;
  isSkinOrLesionVisible: boolean | null;
  appearsDermoscopic: boolean | null;
  imageDomain: "clinical_skin" | "dermoscopic" | "non_skin" | "unclear" | "not_checked";
  suitableForModule: boolean | null;
  qualityIssues: string[];
  visualObservation: string | null;
  reason: string;
  latencyMs: number | null;
}

export interface ClassScoreCandidate {
  code: string;
  label: string;
  modelScore: number;
}

export interface AnalysisResponsePayload {
  requestId: string;
  module: AnalysisModule;
  assessmentStatus: AssessmentStatus;
  moduleAvailability: ModuleAvailabilityStatus;
  predictedClass: {
    code: string;
    label: string;
  } | null;
  modelScore: number | null;
  scoreLabel: string;
  topCandidates: ClassScoreCandidate[];
  unableToAssessReason: string | null;
  modelUnavailableReason: string | null;
  educationalInfo: ClassDefinition | null;
  consultationGuidance: string;
  medicalDisclaimer: string;
  preprocessingSummary: ImageQualityMetrics;
  screening: ImageScreeningResult;
  modelMetadata: ClassifierModelMetadata;
  analyzedAt: string;
}
