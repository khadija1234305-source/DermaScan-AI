import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { preprocessSkinImage, ImagePreprocessingError } from "../lib/ai/image-preprocessing";
import { getModuleMetadata, MEDICAL_DISCLAIMER_TEXT } from "../lib/ai/model-metadata";
import { extractJsonObject, getVisionConfigFromEnv } from "../lib/ai/nvidia-client";
import { buildValidatedPredictionResponse } from "../lib/ai/prediction-validator";
import { checkRateLimit } from "../lib/security/rate-limit";
import { UploadValidationError, validateUploadedImageFile } from "../lib/security/upload-validation";

async function createSampleRgbPng(width = 256, height = 256): Promise<Buffer> {
  const raw = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3;
      raw[idx] = ((x * 7 + y * 3) % 180) + 40;
      raw[idx + 1] = ((x * 5 + y * 11) % 150) + 45;
      raw[idx + 2] = ((x * 13 + y * 2) % 160) + 35;
    }
  }
  return sharp(raw, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

test("module metadata covers broad skin conditions and 7 lesion classes", () => {
  const disease = getModuleMetadata("disease");
  const lesion = getModuleMetadata("lesion");

  const codes = disease.classes.map((c) => c.code);
  assert.ok(codes.includes("Dry Skin"));
  assert.ok(codes.includes("Oily Skin"));
  assert.ok(codes.includes("Acne"));
  assert.ok(codes.includes("Eczema"));
  assert.ok(codes.includes("Healthy Skin"));
  assert.ok(codes.includes("Unable to assess"));
  assert.equal(disease.isClinicallyValidated, false);

  assert.equal(lesion.classes.length, 7);
  assert.deepEqual(
    lesion.classes.map((c) => c.code),
    ["MEL", "NV", "BCC", "AKIEC", "BKL", "DF", "VASC"]
  );
  assert.equal(lesion.isClinicallyValidated, false);
});

test("preprocessSkinImage strips EXIF, resizes to max 1024px, and allows smooth skin photos", async () => {
  const pngBuffer = await createSampleRgbPng(1500, 1200);
  const result = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  assert.ok(Buffer.isBuffer(result.sanitizedJpegBuffer));
  assert.ok(result.sanitizedJpegBuffer.length > 0);
  const resizedMeta = await sharp(result.sanitizedJpegBuffer).metadata();
  assert.ok((resizedMeta.width ?? 0) <= 1024 && (resizedMeta.height ?? 0) <= 1024);
  assert.equal(result.quality.exifStripped, true);
  assert.equal(result.quality.passesBasicQuality, true);
});

test("preprocessSkinImage rejects tiny images under 128px", async () => {
  const tinyBuffer = await createSampleRgbPng(64, 64);
  await assert.rejects(
    () => preprocessSkinImage(tinyBuffer, tinyBuffer.length),
    (err: unknown) => err instanceof ImagePreprocessingError && err.code === "RESOLUTION_TOO_LOW"
  );
});

test("upload validation rejects invalid magic bytes and missing files", async () => {
  await assert.rejects(
    () => validateUploadedImageFile(null),
    (err: unknown) => err instanceof UploadValidationError && err.code === "MISSING_IMAGE"
  );

  const fakeFile = new File([Buffer.from("not-an-image-payload-12345")], "bad.jpg", {
    type: "image/jpeg",
  });
  await assert.rejects(
    () => validateUploadedImageFile(fakeFile),
    (err: unknown) =>
      err instanceof UploadValidationError && err.code === "INVALID_IMAGE_SIGNATURE"
  );
});

test("prediction validator returns api_error without fake predictions when NVIDIA API fails", async () => {
  const pngBuffer = await createSampleRgbPng(256, 256);
  const preprocessed = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  const response = buildValidatedPredictionResponse({
    requestId: "test-req-1",
    module: "disease",
    quality: preprocessed.quality,
    nvidiaAnalysis: {
      success: false,
      modelUsed: "nvidia/nemotron-3.5-super-vl:free",
      errorCode: "UNAUTHORIZED",
      errorMessage: "Invalid NVIDIA API key.",
      imageSuitable: null,
      appearsDermoscopic: null,
      imageDomain: "not_checked",
      skinStatus: null,
      suggestedCategory: null,
      detectedCondition: null,
      skinType: null,
      severity: null,
      possibleConditions: [],
      visualObservations: [],
      reasoningSummary: null,
      recommendedSolutions: [],
      helpfulIngredients: [],
      thingsToAvoid: [],
      whenToSeeDoctor: null,
      qualityIssues: [],
      latencyMs: 95,
    },
  });

  assert.equal(response.assessmentStatus, "api_error");
  assert.equal(response.predictedCategory, null);
  assert.equal(response.carePlan, null);
  assert.equal(response.apiErrorReason, "Invalid NVIDIA API key.");
  assert.equal(response.medicalDisclaimer, MEDICAL_DISCLAIMER_TEXT);
});

test("prediction validator returns unable_to_assess when NVIDIA marks image unsuitable", async () => {
  const pngBuffer = await createSampleRgbPng(256, 256);
  const preprocessed = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  const response = buildValidatedPredictionResponse({
    requestId: "test-req-2",
    module: "lesion",
    quality: preprocessed.quality,
    nvidiaAnalysis: {
      success: true,
      modelUsed: "nvidia/nemotron-3.5-super-vl:free",
      errorCode: null,
      errorMessage: null,
      imageSuitable: false,
      appearsDermoscopic: false,
      imageDomain: "non_skin",
      skinStatus: "unable_to_assess",
      suggestedCategory: "Unable to assess",
      detectedCondition: "Unable to assess",
      skinType: "Unknown",
      severity: "Unknown",
      possibleConditions: [],
      visualObservations: ["No visible human skin lesion in frame"],
      reasoningSummary: "Image does not contain a visible skin lesion.",
      recommendedSolutions: [],
      helpfulIngredients: [],
      thingsToAvoid: [],
      whenToSeeDoctor: null,
      qualityIssues: ["Non-skin content"],
      latencyMs: 210,
    },
  });

  assert.equal(response.assessmentStatus, "unable_to_assess");
  assert.equal(response.predictedCategory, null);
  assert.match(response.unableToAssessReason ?? "", /does not contain a visible skin lesion/i);
});

test("prediction validator builds carePlan and solutions for dry skin patch detection", async () => {
  const pngBuffer = await createSampleRgbPng(256, 256);
  const preprocessed = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  const response = buildValidatedPredictionResponse({
    requestId: "test-req-3",
    module: "disease",
    quality: preprocessed.quality,
    userNotes: "my skin is dry and has a patch on it",
    nvidiaAnalysis: {
      success: true,
      modelUsed: "nvidia/nemotron-3.5-super-vl:free",
      errorCode: null,
      errorMessage: null,
      imageSuitable: true,
      appearsDermoscopic: false,
      imageDomain: "clinical_skin",
      skinStatus: "issue_detected",
      suggestedCategory: "Dry Skin",
      detectedCondition: "Dry Skin with Localized Flaky Patch",
      skinType: "Dry / Sensitive",
      severity: "Mild",
      possibleConditions: ["Dry Skin (Xerosis)", "Eczema", "Contact Dermatitis"],
      visualObservations: ["Localized dry flaking patch", "Mild surface dullness and redness"],
      reasoningSummary:
        "Visible fine flaking and mild redness align with barrier dryness and a localized dry patch.",
      recommendedSolutions: [
        "Use a gentle soap-free hydrating cleanser with lukewarm water.",
        "Apply a fragrance-free ceramide cream immediately after washing.",
      ],
      helpfulIngredients: ["Ceramides", "Colloidal Oatmeal", "Hyaluronic Acid"],
      thingsToAvoid: ["Hot water", "Fragranced products"],
      whenToSeeDoctor: "See a dermatologist if the patch oozes, cracks deeply, or worsens.",
      qualityIssues: [],
      latencyMs: 320,
    },
  });

  assert.equal(response.assessmentStatus, "assessed");
  assert.equal(response.predictedCategory?.code, "Dry Skin");
  assert.equal(response.carePlan?.detectedCondition, "Dry Skin with Localized Flaky Patch");
  assert.equal(response.carePlan?.skinType, "Dry / Sensitive");
  assert.equal(response.carePlan?.recommendedSolutions.length, 2);
  assert.equal(response.educationalInfo?.code, "Dry Skin");
  assert.equal(response.userNotes, "my skin is dry and has a patch on it");
});

test("getVisionConfigFromEnv maps unstable OpenRouter nano model to working super-vl model", () => {
  const prevKey = process.env.NVIDIA_API_KEY;
  const prevUrl = process.env.VISION_API_BASE_URL;
  const prevModel = process.env.VISION_MODEL;

  process.env.NVIDIA_API_KEY = "sk-or-v1-test-placeholder-key";
  process.env.VISION_API_BASE_URL = "https://openrouter.ai/api/v1";
  process.env.VISION_MODEL = "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free";

  const cfg = getVisionConfigFromEnv();
  assert.equal(cfg.model, "nvidia/nemotron-3.5-super-vl:free");

  process.env.NVIDIA_API_KEY = prevKey;
  process.env.VISION_API_BASE_URL = prevUrl;
  process.env.VISION_MODEL = prevModel;
});

test("rate limiter enforces sliding window limit", () => {
  const id = `test-ip-${Date.now()}`;
  for (let i = 0; i < 20; i++) {
    assert.equal(checkRateLimit(id).allowed, true);
  }
  const blocked = checkRateLimit(id);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test("extractJsonObject extracts JSON wrapped in prose and markdown code fences", () => {
  const wrapped =
    'Here is the dermatological observation:\n```json\n{"image_suitable": false, "image_domain": "non_skin"}\n```\nPlease note this is educational.';
  const parsed = extractJsonObject(wrapped) as { image_suitable: boolean; image_domain: string };
  assert.equal(parsed.image_suitable, false);
  assert.equal(parsed.image_domain, "non_skin");

  const proseWithBraces =
    'Result {invalid} followed by {"image_suitable": true, "suggested_category": "Acne"} end.';
  const parsed2 = extractJsonObject(proseWithBraces) as {
    image_suitable: boolean;
    suggested_category: string;
  };
  assert.equal(parsed2.image_suitable, true);
  assert.equal(parsed2.suggested_category, "Acne");
});
