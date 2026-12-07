import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { preprocessSkinImage, ImagePreprocessingError, convertNchwToNhwc } from "../lib/ai/image-preprocessing";
import { getModelMetadata, MEDICAL_DISCLAIMER_TEXT } from "../lib/ai/model-metadata";
import { buildValidatedPredictionResponse } from "../lib/ai/prediction-validator";
import { checkRateLimit } from "../lib/security/rate-limit";
import { UploadValidationError, validateUploadedImageFile } from "../lib/security/upload-validation";

async function createSampleRgbPng(width = 256, height = 256): Promise<Buffer> {
  // Deterministic textured RGB buffer (non-blank so sharpness/contrast checks pass)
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

test("model metadata preserves module separation and HAM10000 dermoscopic constraint", () => {
  const disease = getModelMetadata("disease");
  const lesion = getModelMetadata("lesion");

  assert.equal(disease.classes.length, 5);
  assert.deepEqual(
    disease.classes.map((c) => c.code),
    ["Acne", "Eczema", "Psoriasis", "Rosacea", "Unclassified"]
  );
  assert.equal(disease.isClinicallyValidated, false);

  assert.equal(lesion.classes.length, 7);
  assert.deepEqual(
    lesion.classes.map((c) => c.code),
    ["MEL", "NV", "BCC", "AKIEC", "BKL", "DF", "VASC"]
  );
  assert.equal(lesion.supportedImageDomain, "dermoscopic_only");
  assert.match(lesion.datasetDomainNote, /dermoscopic/i);
  assert.equal(lesion.isClinicallyValidated, false);
});

test("preprocessSkinImage produces [1,3,224,224] NCHW tensor in [-1, 1] and strips EXIF", async () => {
  const pngBuffer = await createSampleRgbPng(320, 280);
  const result = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  assert.deepEqual(result.tensorShape, [1, 3, 224, 224]);
  assert.equal(result.tensorData.length, 3 * 224 * 224);
  assert.equal(result.quality.exifStripped, true);
  assert.equal(result.quality.passesBasicQuality, true);

  let minVal = Infinity;
  let maxVal = -Infinity;
  for (let i = 0; i < result.tensorData.length; i++) {
    if (result.tensorData[i] < minVal) minVal = result.tensorData[i];
    if (result.tensorData[i] > maxVal) maxVal = result.tensorData[i];
  }
  assert.ok(minVal >= -1.0 && maxVal <= 1.0);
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

test("prediction validator never fabricates predictions when ONNX model is unavailable", async () => {
  const pngBuffer = await createSampleRgbPng(256, 256);
  const preprocessed = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  const response = buildValidatedPredictionResponse({
    requestId: "test-req-1",
    module: "disease",
    quality: preprocessed.quality,
    screening: {
      performed: true,
      provider: "nvidia_nim",
      modelUsed: "google/gemma-3-12b-it",
      errorCode: null,
      isSkinOrLesionVisible: true,
      appearsDermoscopic: false,
      imageDomain: "clinical_skin",
      suitableForModule: true,
      qualityIssues: [],
      visualObservation: "Visible skin sample",
      reason: "Suitable for Module A screening",
      latencyMs: 120,
    },
    inference: {
      available: false,
      availabilityStatus: "model_not_loaded",
      rawScores: null,
      scoresAreProbabilities: false,
      unavailableReason: "Trained ONNX weights not loaded.",
    },
  });

  assert.equal(response.assessmentStatus, "model_unavailable");
  assert.equal(response.predictedClass, null);
  assert.equal(response.modelScore, null);
  assert.deepEqual(response.topCandidates, []);
  assert.equal(response.medicalDisclaimer, MEDICAL_DISCLAIMER_TEXT);
});

test("prediction validator returns unable_to_assess when non-dermoscopic image hits HAM10000", async () => {
  const pngBuffer = await createSampleRgbPng(256, 256);
  const preprocessed = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  const response = buildValidatedPredictionResponse({
    requestId: "test-req-2",
    module: "lesion",
    quality: preprocessed.quality,
    screening: {
      performed: true,
      provider: "nvidia_nim",
      modelUsed: "google/gemma-3-12b-it",
      errorCode: null,
      isSkinOrLesionVisible: true,
      appearsDermoscopic: false,
      imageDomain: "clinical_skin",
      suitableForModule: false,
      qualityIssues: ["Not a dermoscopic capture"],
      visualObservation: "Ordinary smartphone photo",
      reason: "Standard camera photo detected rather than dermoscopic view.",
      latencyMs: 150,
    },
    inference: {
      available: true,
      availabilityStatus: "ready_local_onnx",
      rawScores: [3.2, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1],
      scoresAreProbabilities: false,
      unavailableReason: null,
    },
  });

  assert.equal(response.assessmentStatus, "unable_to_assess");
  assert.equal(response.predictedClass, null);
  assert.match(response.unableToAssessReason ?? "", /HAM10000 requires magnified dermoscopic/i);
});

test("prediction validator classifies cleanly when valid ONNX logits pass thresholds", async () => {
  const pngBuffer = await createSampleRgbPng(256, 256);
  const preprocessed = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  const response = buildValidatedPredictionResponse({
    requestId: "test-req-3",
    module: "disease",
    quality: preprocessed.quality,
    screening: {
      performed: false,
      provider: "skipped",
      modelUsed: null,
      errorCode: null,
      isSkinOrLesionVisible: null,
      appearsDermoscopic: null,
      imageDomain: "not_checked",
      suitableForModule: null,
      qualityIssues: [],
      visualObservation: null,
      reason: "Skipped in unit test",
      latencyMs: null,
    },
    inference: {
      available: true,
      availabilityStatus: "ready_local_onnx",
      rawScores: [0.1, 4.5, 0.2, 0.3, 0.1],
      scoresAreProbabilities: false,
      unavailableReason: null,
    },
  });

  assert.equal(response.assessmentStatus, "classified");
  assert.equal(response.predictedClass?.code, "Eczema");
  assert.ok(response.modelScore !== null && response.modelScore > 0.85);
  assert.ok(response.educationalInfo?.code === "Eczema");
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

test("convertNchwToNhwc preserves RGB channel order for Keras/TF ONNX models", () => {
  const nchw = new Float32Array([
    1, 2, 3, 4, // R (2x2)
    5, 6, 7, 8, // G
    9, 10, 11, 12, // B
  ]);
  const nhwc = convertNchwToNhwc(nchw, 2, 2);
  assert.deepEqual(Array.from(nhwc), [1, 5, 9, 2, 6, 10, 3, 7, 11, 4, 8, 12]);
});

test("prediction validator preserves already-normalized softmax probabilities without double-softmaxing", async () => {
  const pngBuffer = await createSampleRgbPng(256, 256);
  const preprocessed = await preprocessSkinImage(pngBuffer, pngBuffer.length);

  const response = buildValidatedPredictionResponse({
    requestId: "test-req-probs",
    module: "disease",
    quality: preprocessed.quality,
    screening: {
      performed: false,
      provider: "skipped",
      modelUsed: null,
      errorCode: null,
      isSkinOrLesionVisible: null,
      appearsDermoscopic: null,
      imageDomain: "not_checked",
      suitableForModule: null,
      qualityIssues: [],
      visualObservation: null,
      reason: "Skipped in unit test",
      latencyMs: null,
    },
    inference: {
      available: true,
      availabilityStatus: "ready_local_onnx",
      rawScores: [0.02, 0.03, 0.91, 0.02, 0.02],
      scoresAreProbabilities: false,
      unavailableReason: null,
    },
  });

  assert.equal(response.assessmentStatus, "classified");
  assert.equal(response.predictedClass?.code, "Psoriasis");
  assert.equal(response.modelScore, 0.91);
});
