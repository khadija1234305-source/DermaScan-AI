export type AnalysisModule = "disease" | "lesion";

export type AssessmentStatus =
  | "assessed"
  | "unable_to_assess"
  | "api_error";

export type SkinStatus =
  | "healthy"
  | "issue_detected"
  | "unable_to_assess";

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
  careSolutions: string[];
  helpfulIngredients: string[];
  thingsToAvoid: string[];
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
  skinStatus: SkinStatus | null;
  suggestedCategory: string | null;
  detectedCondition: string | null;
  skinType: string | null;
  severity: string | null;
  possibleConditions: string[];
  visualObservations: string[];
  reasoningSummary: string | null;
  recommendedSolutions: string[];
  helpfulIngredients: string[];
  thingsToAvoid: string[];
  whenToSeeDoctor: string | null;
  qualityIssues: string[];
  latencyMs: number | null;
}

export interface SkinCarePlan {
  skinStatus: SkinStatus;
  detectedCondition: string;
  skinType: string;
  severity: string;
  possibleConditions: string[];
  recommendedSolutions: string[];
  helpfulIngredients: string[];
  thingsToAvoid: string[];
  whenToSeeDoctor: string;
}

export interface AnalysisResponsePayload {
  requestId: string;
  module: AnalysisModule;
  assessmentStatus: AssessmentStatus;
  predictedCategory: {
    code: string;
    label: string;
  } | null;
  carePlan: SkinCarePlan | null;
  userNotes: string | null;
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
