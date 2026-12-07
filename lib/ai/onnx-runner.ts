import fs from "node:fs";
import path from "node:path";
import { convertNchwToNhwc } from "./image-preprocessing";
import type { AnalysisModule, ModuleAvailabilityStatus } from "./types";

export interface InferenceBackendResult {
  available: boolean;
  availabilityStatus: ModuleAvailabilityStatus;
  rawScores: number[] | null;
  scoresAreProbabilities: boolean;
  unavailableReason: string | null;
}

type OnnxSession = {
  inputNames: readonly string[];
  outputNames: readonly string[];
  inputMetadata?: Array<{ dimensions?: readonly (number | string)[] }>;
  run(feeds: Record<string, unknown>): Promise<Record<string, { data: Float32Array | number[] }>>;
};

const sessionCache = new Map<string, Promise<OnnxSession>>();

function getConfiguredModelPath(module: AnalysisModule): string {
  const defaultFileName =
    module === "disease"
      ? "disease-mobilenetv2.onnx"
      : "lesion-ham10000-mobilenetv2.onnx";

  const envValue =
    module === "disease"
      ? process.env.DISEASE_MODEL_PATH?.trim()
      : process.env.LESION_MODEL_PATH?.trim();

  if (envValue) {
    return path.resolve(/*turbopackIgnore: true*/ process.cwd(), envValue);
  }

  return path.join(process.cwd(), "models", defaultFileName);
}

function getExternalInferenceUrl(module: AnalysisModule): string | null {
  const url =
    module === "disease"
      ? process.env.DISEASE_INFERENCE_URL?.trim()
      : process.env.LESION_INFERENCE_URL?.trim();
  return url || null;
}

function resolveExpectedLayout(session: OnnxSession): "NCHW" | "NHWC" {
  const envLayout = process.env.MODEL_TENSOR_LAYOUT?.trim().toUpperCase();
  if (envLayout === "NHWC" || envLayout === "NCHW") {
    return envLayout;
  }
  const dims = session.inputMetadata?.[0]?.dimensions;
  if (Array.isArray(dims) && dims.length === 4 && Number(dims[3]) === 3) {
    return "NHWC";
  }
  return "NCHW";
}

export function getModuleAvailability(module: AnalysisModule): {
  status: ModuleAvailabilityStatus;
  ready: boolean;
  details: string;
} {
  const externalUrl = getExternalInferenceUrl(module);
  if (externalUrl) {
    return {
      status: "ready_external_service",
      ready: true,
      details: `External inference endpoint configured for ${module} module.`,
    };
  }

  const modelPath = getConfiguredModelPath(module);
  if (fs.existsSync(/*turbopackIgnore: true*/ modelPath)) {
    return {
      status: "ready_local_onnx",
      ready: true,
      details: `Local ONNX model file detected at ${path.basename(modelPath)}.`,
    };
  }

  return {
    status: "model_not_loaded",
    ready: false,
    details:
      `Trained MobileNetV2 ONNX weights (${path.basename(modelPath)}) are not present ` +
      `and no external inference endpoint is configured. Module is honestly marked not ready.`,
  };
}

async function getOrCreateOnnxSession(modelPath: string): Promise<OnnxSession> {
  const cached = sessionCache.get(modelPath);
  if (cached) return cached;

  const sessionPromise = (async () => {
    const ort = await import("onnxruntime-node");
    const session = await ort.InferenceSession.create(modelPath, {
      executionProviders: ["cpu"],
    });
    return session as unknown as OnnxSession;
  })();

  sessionCache.set(modelPath, sessionPromise);
  try {
    return await sessionPromise;
  } catch (err) {
    sessionCache.delete(modelPath);
    throw err;
  }
}

async function runExternalInference(
  endpointUrl: string,
  module: AnalysisModule,
  tensorData: Float32Array,
  tensorShape: [1, 3, 224, 224]
): Promise<InferenceBackendResult> {
  const token = process.env.EXTERNAL_INFERENCE_TOKEN?.trim();
  const timeoutMs = Math.max(
    3000,
    Number.parseInt(process.env.EXTERNAL_INFERENCE_TIMEOUT_MS ?? "15000", 10) || 15000
  );

  try {
    const res = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        module,
        tensorShape,
        tensorData: Array.from(tensorData),
      }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });

    if (!res.ok) {
      console.warn(`[DermaScan][Inference] External ${module} service returned HTTP ${res.status}`);
      return {
        available: false,
        availabilityStatus: "model_not_loaded",
        rawScores: null,
        scoresAreProbabilities: false,
        unavailableReason: `External inference service returned HTTP ${res.status}.`,
      };
    }

    const payload = (await res.json()) as {
      scores?: number[];
      logits?: number[];
      probabilities?: number[];
    };
    const scores = payload.probabilities ?? payload.scores ?? payload.logits;
    if (!Array.isArray(scores) || scores.length === 0) {
      return {
        available: false,
        availabilityStatus: "model_not_loaded",
        rawScores: null,
        scoresAreProbabilities: false,
        unavailableReason: "External inference service returned an invalid score payload.",
      };
    }

    return {
      available: true,
      availabilityStatus: "ready_external_service",
      rawScores: scores.map(Number),
      scoresAreProbabilities: Boolean(payload.probabilities),
      unavailableReason: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown external inference error";
    console.warn(`[DermaScan][Inference] External ${module} service error: ${message}`);
    return {
      available: false,
      availabilityStatus: "model_not_loaded",
      rawScores: null,
      scoresAreProbabilities: false,
      unavailableReason: `External inference service request failed: ${message}`,
    };
  }
}

/**
 * Executes trained MobileNetV2 ONNX inference locally via onnxruntime-node
 * or delegates to a configured external inference endpoint.
 * Automatically adapts NCHW vs NHWC tensor layout for PyTorch or TF/Keras ONNX exports.
 * NEVER fabricates predictions or scores when weights are missing.
 */
export async function runClassifierInference(
  module: AnalysisModule,
  tensorData: Float32Array,
  tensorShape: [1, 3, 224, 224]
): Promise<InferenceBackendResult> {
  const externalUrl = getExternalInferenceUrl(module);
  if (externalUrl) {
    return runExternalInference(externalUrl, module, tensorData, tensorShape);
  }

  const modelPath = getConfiguredModelPath(module);
  if (!fs.existsSync(/*turbopackIgnore: true*/ modelPath)) {
    console.info(
      `[DermaScan][Inference] module=${module} status=model_not_loaded missing=${path.basename(modelPath)}`
    );
    return {
      available: false,
      availabilityStatus: "model_not_loaded",
      rawScores: null,
      scoresAreProbabilities: false,
      unavailableReason:
        `The ${module === "disease" ? "Skin Disease" : "HAM10000 Skin Lesion"} MobileNetV2 ONNX model ` +
        `is not deployed yet (${path.basename(modelPath)} not found, and no external inference URL is configured). ` +
        `Image preprocessing ran normally, and no fabricated predictions were generated.`,
    };
  }

  try {
    const ort = await import("onnxruntime-node");
    const session = await getOrCreateOnnxSession(modelPath);
    const inputName = session.inputNames[0];
    const outputName = session.outputNames[0];
    if (!inputName || !outputName) {
      throw new Error("ONNX model is missing expected input or output tensor bindings.");
    }

    const layout = resolveExpectedLayout(session);
    const finalData = layout === "NHWC" ? convertNchwToNhwc(tensorData) : tensorData;
    const finalShape: [number, number, number, number] =
      layout === "NHWC" ? [1, 224, 224, 3] : tensorShape;

    const inputTensor = new ort.Tensor("float32", finalData, finalShape);
    const outputs = await session.run({ [inputName]: inputTensor });
    const outputTensor = outputs[outputName];
    if (!outputTensor?.data) {
      throw new Error("ONNX runtime returned empty output tensor.");
    }

    return {
      available: true,
      availabilityStatus: "ready_local_onnx",
      rawScores: Array.from(outputTensor.data as Float32Array),
      scoresAreProbabilities: false,
      unavailableReason: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown ONNX execution error";
    console.error(`[DermaScan][Inference] ONNX error on module=${module}: ${message}`);
    return {
      available: false,
      availabilityStatus: "model_not_loaded",
      rawScores: null,
      scoresAreProbabilities: false,
      unavailableReason: `ONNX inference engine could not execute the model: ${message}`,
    };
  }
}
