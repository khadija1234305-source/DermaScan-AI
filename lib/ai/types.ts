export type AnalysisModule = "disease" | "lesion";

export type AssessmentStatus =
  | "assessed"
  | "unable_to_assess"
  | "api_error";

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

export interface ModuleMetadata {
  module: AnalysisModule;
  displayName: string;
  visionProvider: string;
  datasetDomainNote: string;
  supportedImageDomain: "clinical_skin_photo" | "dermoscopic_only";
  isClinicallyValidated: false;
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
  quality: ImageQualityMetrics;
}

export type NvidiaErrorCode =
  | "MISSING_KEY"
  | "INVALID_KEY_FORMAT"
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "HTTP_ERROR"
  | "TIMEOUT"
  | "PARSE_ERROR";

export interface NvidiaVisionResult {
  success: boolean;
  modelUsed: string | null;
  errorCode: NvidiaErrorCode | null;
  errorMessage: string | null;
  imageSuitable: boolean | null;
  appearsDermoscopic: boolean | null;
  imageDomain: "clinical_skin" | "dermoscopic" | "non_skin" | "unclear" | "not_checked";
  suggestedCategory: string | null;
  visualObservations: string[];
  reasoningSummary: string | null;
  qualityIssues: string[];
  latencyMs: number | null;
}

export interface AnalysisResponsePayload {
  requestId: string;
  module: AnalysisModule;
  assessmentStatus: AssessmentStatus;
  predictedCategory: {
    code: string;
    label: string;
  } | null;
  unableToAssessReason: string | null;
  apiErrorReason: string | null;
  educationalInfo: ClassDefinition | null;
  consultationGuidance: string;
  medicalDisclaimer: string;
  preprocessingSummary: ImageQualityMetrics;
  nvidiaAnalysis: NvidiaVisionResult;
  moduleMetadata: ModuleMetadata;
  analyzedAt: string;
}
