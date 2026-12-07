import { z } from "zod";
import type { AnalysisModule, ImageScreeningResult } from "./types";

const DEFAULT_BASE_URL = "https://integrate.api.nvidia.com/v1";
const DEFAULT_SCREENING_MODEL = "google/gemma-3-12b-it";

const ScreeningResponseSchema = z.object({
  is_skin_or_lesion_visible: z.boolean(),
  appears_dermoscopic: z.boolean(),
  image_domain: z.enum(["clinical_skin", "dermoscopic", "non_skin", "unclear"]),
  quality_issues: z.array(z.string()).max(6),
  suitable_for_module: z.boolean(),
  reason: z.string().min(1).max(400),
  visual_observation: z.string().min(1).max(400),
});

export interface NvidiaHealthStatus {
  configured: boolean;
  keyFormatValid: boolean;
  reachable: boolean;
  selectedScreeningModel: string;
  selectedModelAvailable: boolean;
  availableModelsCount: number;
  error: string | null;
}

function isLikelyNvidiaCredential(apiKey: string): boolean {
  return apiKey.startsWith("nvapi-") || apiKey.split(".").length === 3;
}

function assertServerSide() {
  if (typeof window !== "undefined") {
    throw new Error("nvidia-client must never be imported or executed in the browser.");
  }
}

function getNvidiaConfig() {
  assertServerSide();
  const apiKey = process.env.NVIDIA_API_KEY?.trim().replace(/^['"]|['"]$/g, "") || "";
  const baseUrl = (process.env.NVIDIA_API_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(
    /\/+$/,
    ""
  );
  const model = process.env.NVIDIA_SCREENING_MODEL?.trim() || DEFAULT_SCREENING_MODEL;
  const timeoutMs = Math.max(
    3000,
    Number.parseInt(process.env.NVIDIA_REQUEST_TIMEOUT_MS ?? "18000", 10) || 18000
  );

  return { apiKey, baseUrl, model, timeoutMs };
}

/**
 * Inspects available NVIDIA NIM models server-side without ever logging or returning secrets.
 */
export async function checkNvidiaHealth(): Promise<NvidiaHealthStatus> {
  const { apiKey, baseUrl, model } = getNvidiaConfig();
  if (!apiKey) {
    return {
      configured: false,
      keyFormatValid: false,
      reachable: false,
      selectedScreeningModel: model,
      selectedModelAvailable: false,
      availableModelsCount: 0,
      error: "NVIDIA_API_KEY is not configured in the server environment.",
    };
  }

  const keyFormatValid = isLikelyNvidiaCredential(apiKey);

  try {
    const res = await fetch(`${baseUrl}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        configured: true,
        keyFormatValid,
        reachable: false,
        selectedScreeningModel: model,
        selectedModelAvailable: false,
        availableModelsCount: 0,
        error: `NVIDIA models endpoint returned HTTP ${res.status}.`,
      };
    }

    const payload = (await res.json()) as { data?: Array<{ id?: string }> };
    const modelIds = (payload.data ?? []).map((item) => item.id).filter(Boolean) as string[];

    return {
      configured: true,
      keyFormatValid,
      reachable: keyFormatValid,
      selectedScreeningModel: model,
      selectedModelAvailable: modelIds.includes(model),
      availableModelsCount: modelIds.length,
      error: keyFormatValid
        ? null
        : "Configured NVIDIA_API_KEY does not match NVIDIA NIM credential format (expected nvapi-... or JWT); suitability screening will fall back to local Sharp checks.",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown network error";
    return {
      configured: true,
      keyFormatValid,
      reachable: false,
      selectedScreeningModel: model,
      selectedModelAvailable: false,
      availableModelsCount: 0,
      error: `Failed to reach NVIDIA API: ${message}`,
    };
  }
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("NVIDIA response did not contain a valid JSON object.");
  }
  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
}

/**
 * Uses a verified general-purpose NVIDIA Vision-Language model ONLY for pre-inference
 * image suitability and domain screening (never for medical diagnosis or disease scoring).
 */
export async function screenImageWithNvidia(
  sanitizedJpegBuffer: Buffer,
  module: AnalysisModule
): Promise<ImageScreeningResult> {
  const { apiKey, baseUrl, model, timeoutMs } = getNvidiaConfig();
  if (!apiKey) {
    return {
      performed: false,
      provider: "skipped",
      modelUsed: null,
      errorCode: "MISSING_KEY",
      isSkinOrLesionVisible: null,
      appearsDermoscopic: null,
      imageDomain: "not_checked",
      suitableForModule: null,
      qualityIssues: [],
      visualObservation: null,
      reason: "Server-side NVIDIA_API_KEY is not configured; automated VLM suitability screening skipped.",
      latencyMs: null,
    };
  }

  if (!isLikelyNvidiaCredential(apiKey)) {
    console.warn(`[DermaScan][NVIDIA] Skipping screening for module=${module}: invalid NVIDIA_API_KEY credential format.`);
    return {
      performed: false,
      provider: "skipped",
      modelUsed: model,
      errorCode: "INVALID_KEY_FORMAT",
      isSkinOrLesionVisible: null,
      appearsDermoscopic: null,
      imageDomain: "not_checked",
      suitableForModule: null,
      qualityIssues: [],
      visualObservation: null,
      reason:
        "Server NVIDIA_API_KEY does not match an NVIDIA NIM token (expected nvapi-... or JWT). Automated VLM screening skipped; local Sharp optical checks remain active.",
      latencyMs: null,
    };
  }

  const moduleInstruction =
    module === "disease"
      ? "Target module is Module A (Clinical/Visible Skin Condition Photography). Mark suitable_for_module=true ONLY if human skin is clearly visible, sufficiently lit/focused, and not an unrelated object, screenshot, text document, or blank image."
      : "Target module is Module B (HAM10000 Dermoscopic Skin Lesion Model). CRITICAL: HAM10000 is trained strictly on magnified dermoscopic images (dermatoscope optics, close-up pigmented/vascular lesion filling frame, often circular vignette, gel/polarized lighting, or scale markers), NOT ordinary wide-angle smartphone skin photos or unrelated scenes. Mark suitable_for_module=true ONLY if the image appears to be a close-up dermoscopic lesion capture; if it looks like an ordinary smartphone photo of skin/face/body or non-skin object, set appears_dermoscopic=false and suitable_for_module=false and explain the dermoscopic domain requirement.";

  const combinedPrompt = [
    "You are an image-quality and domain-suitability screener for an educational dermatology research prototype.",
    "STRICT SAFETY RULE: You are NOT a medical classifier. Do NOT diagnose any condition, do NOT name a disease diagnosis, do NOT estimate disease probability, and do NOT prescribe or recommend treatment.",
    moduleInstruction,
    `Evaluate image domain suitability and visual quality for module="${module}".`,
    "Return ONLY valid JSON (no markdown prose) with exact keys:",
    '{ "is_skin_or_lesion_visible": boolean, "appears_dermoscopic": boolean, "image_domain": "clinical_skin" | "dermoscopic" | "non_skin" | "unclear", "quality_issues": string[], "suitable_for_module": boolean, "reason": string, "visual_observation": string }',
  ].join("\n");

  const base64Image = sanitizedJpegBuffer.toString("base64");
  const startedAt = Date.now();

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 350,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: combinedPrompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                },
              },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });

    const latencyMs = Date.now() - startedAt;

    if (!response.ok) {
      console.warn(`[DermaScan][NVIDIA] HTTP ${response.status} from ${model} in ${latencyMs}ms`);
      return {
        performed: false,
        provider: "nvidia_nim",
        modelUsed: model,
        errorCode: "HTTP_ERROR",
        isSkinOrLesionVisible: null,
        appearsDermoscopic: null,
        imageDomain: "not_checked",
        suitableForModule: null,
        qualityIssues: [],
        visualObservation: null,
        reason: `NVIDIA suitability screening failed with HTTP ${response.status}; proceeding strictly with local optical quality checks.`,
        latencyMs,
      };
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = data.choices?.[0]?.message?.content ?? "";
    const parsedJson = extractJsonObject(rawContent);
    const validated = ScreeningResponseSchema.parse(parsedJson);

    return {
      performed: true,
      provider: "nvidia_nim",
      modelUsed: model,
      errorCode: null,
      isSkinOrLesionVisible: validated.is_skin_or_lesion_visible,
      appearsDermoscopic: validated.appears_dermoscopic,
      imageDomain: validated.image_domain,
      suitableForModule: validated.suitable_for_module,
      qualityIssues: validated.quality_issues,
      visualObservation: validated.visual_observation,
      reason: validated.reason,
      latencyMs,
    };
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    console.warn(
      `[DermaScan][NVIDIA] ${isTimeout ? "Timeout" : "Parse/Network failure"} on ${model} after ${latencyMs}ms`
    );
    return {
      performed: false,
      provider: "nvidia_nim",
      modelUsed: model,
      errorCode: isTimeout ? "TIMEOUT" : "PARSE_ERROR",
      isSkinOrLesionVisible: null,
      appearsDermoscopic: null,
      imageDomain: "not_checked",
      suitableForModule: null,
      qualityIssues: [],
      visualObservation: null,
      reason: isTimeout
        ? "NVIDIA suitability screening timed out; falling back to local optical quality checks."
        : "NVIDIA suitability screening returned an unparseable or failed response; falling back to local optical quality checks.",
      latencyMs,
    };
  }
}
