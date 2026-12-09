import { z } from "zod";
import type { AnalysisModule, NvidiaErrorCode, NvidiaVisionResult } from "./types";

const NVIDIA_DIRECT_BASE_URL = "https://integrate.api.nvidia.com/v1";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const DEFAULT_NVIDIA_MODEL = "google/gemma-3-12b-it";
const DEFAULT_OPENROUTER_MODEL = "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free";
const OPENROUTER_FALLBACK_MODEL = "nvidia/nemotron-3.5-super-vl:free";

const DiseaseCategorySchema = z.enum([
  "Acne",
  "Eczema",
  "Psoriasis",
  "Rosacea",
  "Unable to assess",
]);

const LesionCategorySchema = z.enum([
  "MEL",
  "NV",
  "BCC",
  "AKIEC",
  "BKL",
  "DF",
  "VASC",
  "Unable to assess",
]);

function makeVisionResponseSchema<T extends z.ZodTypeAny>(categorySchema: T) {
  return z.object({
    image_suitable: z.boolean().default(true),
    appears_dermoscopic: z.boolean().default(false),
    image_domain: z
      .enum(["clinical_skin", "dermoscopic", "non_skin", "unclear"])
      .default("unclear"),
    suggested_category: categorySchema,
    visual_observations: z
      .union([z.array(z.string()), z.string()])
      .transform((val) =>
        (Array.isArray(val) ? val : [val]).map((s) => s.trim()).filter(Boolean).slice(0, 8)
      )
      .refine((arr) => arr.length >= 1, "At least one visual observation is required."),
    reasoning_summary: z.string().trim().min(1).max(1200),
    quality_issues: z
      .union([z.array(z.string()), z.string()])
      .optional()
      .default([])
      .transform((val) =>
        (Array.isArray(val) ? val : [val]).map((s) => s.trim()).filter(Boolean).slice(0, 8)
      ),
  });
}

const DiseaseVisionResponseSchema = makeVisionResponseSchema(DiseaseCategorySchema);
const LesionVisionResponseSchema = makeVisionResponseSchema(LesionCategorySchema);

export interface NvidiaHealthStatus {
  configured: boolean;
  provider: "openrouter" | "nvidia_nim" | "unconfigured";
  keyFormatValid: boolean;
  reachable: boolean;
  selectedVisionModel: string;
  selectedModelAvailable: boolean;
  selectedModelSupportsImage: boolean | null;
  availableModelsCount: number;
  error: string | null;
}

function assertServerSide() {
  if (typeof window !== "undefined") {
    throw new Error("nvidia-client must never be imported or executed in the browser.");
  }
}

function cleanEnvValue(raw: string | undefined): string {
  return raw?.trim().replace(/^['"]|['"]$/g, "") || "";
}

export function getVisionConfigFromEnv() {
  assertServerSide();
  const openrouterKey = cleanEnvValue(process.env.OPENROUTER_API_KEY);
  const nvidiaKey = cleanEnvValue(process.env.NVIDIA_API_KEY);
  const apiKey = openrouterKey || nvidiaKey;

  const isOpenRouterKey = apiKey.startsWith("sk-or-");
  const isNvidiaDirectKey = apiKey.startsWith("nvapi-") || apiKey.split(".").length === 3;

  const explicitBaseUrl = cleanEnvValue(
    process.env.VISION_API_BASE_URL || process.env.NVIDIA_API_BASE_URL
  );
  const baseUrl = (
    explicitBaseUrl || (isOpenRouterKey ? OPENROUTER_BASE_URL : NVIDIA_DIRECT_BASE_URL)
  ).replace(/\/+$/, "");

  const usingOpenRouter = baseUrl.includes("openrouter.ai") || isOpenRouterKey;

  const explicitModel = cleanEnvValue(
    process.env.VISION_MODEL ||
      process.env.NVIDIA_VISION_MODEL ||
      process.env.NVIDIA_SCREENING_MODEL
  );

  // If using OpenRouter with a bare NVIDIA model ID, map cleanly to a verified image-capable OpenRouter NVIDIA VL model
  let model = explicitModel || (usingOpenRouter ? DEFAULT_OPENROUTER_MODEL : DEFAULT_NVIDIA_MODEL);
  if (usingOpenRouter && model === DEFAULT_NVIDIA_MODEL && !explicitBaseUrl.includes("nvidia.com")) {
    model = DEFAULT_OPENROUTER_MODEL;
  }

  const timeoutMs = Math.max(
    5000,
    Number.parseInt(process.env.NVIDIA_REQUEST_TIMEOUT_MS ?? "30000", 10) || 30000
  );

  return {
    apiKey,
    baseUrl,
    model,
    timeoutMs,
    usingOpenRouter,
    keyFormatValid: isOpenRouterKey || isNvidiaDirectKey,
  };
}

/**
 * Inspects Vision API health, image-input capability, and model availability strictly server-side
 * without ever logging or returning API keys.
 */
export async function checkNvidiaHealth(): Promise<NvidiaHealthStatus> {
  const { apiKey, baseUrl, model, usingOpenRouter, keyFormatValid } = getVisionConfigFromEnv();

  if (!apiKey) {
    return {
      configured: false,
      provider: "unconfigured",
      keyFormatValid: false,
      reachable: false,
      selectedVisionModel: model,
      selectedModelAvailable: false,
      selectedModelSupportsImage: null,
      availableModelsCount: 0,
      error: "OPENROUTER_API_KEY / NVIDIA_API_KEY is not configured in process.env.",
    };
  }

  const provider = usingOpenRouter ? "openrouter" : "nvidia_nim";

  try {
    if (usingOpenRouter) {
      const [authRes, modelsRes] = await Promise.all([
        fetch(`${baseUrl}/auth/key`, {
          method: "GET",
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(8000),
          cache: "no-store",
        }),
        fetch(`${baseUrl}/models`, {
          method: "GET",
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(8000),
          cache: "no-store",
        }),
      ]);

      if (!authRes.ok) {
        return {
          configured: true,
          provider,
          keyFormatValid,
          reachable: false,
          selectedVisionModel: model,
          selectedModelAvailable: false,
          selectedModelSupportsImage: null,
          availableModelsCount: 0,
          error: `OpenRouter authentication check returned HTTP ${authRes.status}.`,
        };
      }

      type OpenRouterModelEntry = {
        id?: string;
        architecture?: { input_modalities?: string[] };
      };
      let models: OpenRouterModelEntry[] = [];
      if (modelsRes.ok) {
        const data = (await modelsRes.json()) as { data?: OpenRouterModelEntry[] };
        models = data.data ?? [];
      }

      const matchedModel = models.find((m) => m.id === model);
      const supportsImage = matchedModel?.architecture?.input_modalities
        ? matchedModel.architecture.input_modalities.includes("image")
        : null;

      return {
        configured: true,
        provider,
        keyFormatValid: true,
        reachable: true,
        selectedVisionModel: model,
        selectedModelAvailable: models.length === 0 ? true : Boolean(matchedModel),
        selectedModelSupportsImage: supportsImage,
        availableModelsCount: models.length,
        error:
          supportsImage === false
            ? `Selected model ${model} does not declare image input modality.`
            : null,
      };
    }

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
        provider,
        keyFormatValid,
        reachable: false,
        selectedVisionModel: model,
        selectedModelAvailable: false,
        selectedModelSupportsImage: null,
        availableModelsCount: 0,
        error: `Vision API models endpoint returned HTTP ${res.status}.`,
      };
    }

    const payload = (await res.json()) as { data?: Array<{ id?: string }> };
    const modelIds = (payload.data ?? []).map((item) => item.id).filter(Boolean) as string[];

    return {
      configured: true,
      provider,
      keyFormatValid,
      reachable: keyFormatValid,
      selectedVisionModel: model,
      selectedModelAvailable: modelIds.includes(model),
      selectedModelSupportsImage: modelIds.includes(model) ? true : null,
      availableModelsCount: modelIds.length,
      error: keyFormatValid
        ? null
        : "API key does not match expected nvapi-... or sk-or-... credential format.",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown network error";
    return {
      configured: true,
      provider,
      keyFormatValid,
      reachable: false,
      selectedVisionModel: model,
      selectedModelAvailable: false,
      selectedModelSupportsImage: null,
      availableModelsCount: 0,
      error: `Failed to reach Vision API: ${message}`,
    };
  }
}

/**
 * Robustly extracts the first valid JSON object from raw model text, even when wrapped in
 * conversational prose, multiple markdown code fences, or trailing commentary.
 */
export function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error("Empty model response.");
  }

  // 1. Direct parse attempt
  try {
    const direct = JSON.parse(trimmed);
    if (direct && typeof direct === "object") return direct;
  } catch {
    // Continue to code-fence & balanced-brace extraction
  }

  // 2. Try every markdown fenced block
  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
  let fenceMatch: RegExpExecArray | null;
  while ((fenceMatch = fenceRegex.exec(trimmed)) !== null) {
    const inside = fenceMatch[1]?.trim();
    if (!inside) continue;
    try {
      const parsed = JSON.parse(inside);
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      // Try next block or brace scanner
    }
  }

  // 3. Balanced-brace scanner handling strings and escapes
  for (let start = 0; start < trimmed.length; start++) {
    if (trimmed[start] !== "{") continue;
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let end = start; end < trimmed.length; end++) {
      const ch = trimmed[end];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === "\\") {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }

      if (ch === '"') {
        inString = true;
      } else if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) {
          const candidate = trimmed.slice(start, end + 1);
          try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === "object") return parsed;
          } catch {
            break; // Try next '{'
          }
        }
      }
    }
  }

  throw new Error("Vision API response did not contain a parseable JSON object.");
}

function extractMessageText(apiPayload: unknown): string {
  const payload = apiPayload as {
    choices?: Array<{
      message?: {
        content?: string | Array<{ type?: string; text?: string }>;
        reasoning?: string;
      };
    }>;
  };
  const msg = payload?.choices?.[0]?.message;
  if (!msg) return "";

  if (typeof msg.content === "string" && msg.content.trim()) {
    return msg.content;
  }
  if (Array.isArray(msg.content)) {
    const joined = msg.content
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .join("\n")
      .trim();
    if (joined) return joined;
  }
  if (typeof msg.reasoning === "string" && msg.reasoning.trim()) {
    return msg.reasoning;
  }
  return "";
}

function buildErrorResult(
  model: string | null,
  errorCode: NvidiaErrorCode,
  errorMessage: string,
  latencyMs: number | null = null
): NvidiaVisionResult {
  return {
    success: false,
    modelUsed: model,
    errorCode,
    errorMessage,
    imageSuitable: null,
    appearsDermoscopic: null,
    imageDomain: "not_checked",
    suggestedCategory: null,
    visualObservations: [],
    reasoningSummary: null,
    qualityIssues: [],
    latencyMs,
  };
}

async function callVisionCompletions(params: {
  baseUrl: string;
  apiKey: string;
  model: string;
  prompt: string;
  base64Image: string;
  timeoutMs: number;
  usingOpenRouter: boolean;
}) {
  const { baseUrl, apiKey, model, prompt, base64Image, timeoutMs, usingOpenRouter } = params;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  if (usingOpenRouter) {
    headers["HTTP-Referer"] = "https://dermascan-ai.vercel.app";
    headers["X-Title"] = "DermaScan AI";
  }

  return fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.1,
      max_tokens: 900,
      ...(usingOpenRouter ? { reasoning: { effort: "low" } } : {}),
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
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
}

/**
 * Sends a sanitized JPEG image (max 1024px) strictly server-side to the configured Vision API,
 * logs raw HTTP status and response body (never logging API keys), parses wrapped JSON robustly,
 * and retries once if parsing fails.
 */
export async function analyzeSkinImageWithNvidia(
  sanitizedJpegBuffer: Buffer,
  module: AnalysisModule
): Promise<NvidiaVisionResult> {
  const { apiKey, baseUrl, model, timeoutMs, usingOpenRouter, keyFormatValid } =
    getVisionConfigFromEnv();

  if (!apiKey) {
    console.warn("[DermaScan][Vision] Missing OPENROUTER_API_KEY / NVIDIA_API_KEY in process.env");
    return buildErrorResult(
      null,
      "MISSING_KEY",
      "Server environment variable OPENROUTER_API_KEY / NVIDIA_API_KEY is missing."
    );
  }

  if (!keyFormatValid) {
    console.warn(`[DermaScan][Vision] Unrecognized API key format for module=${module}.`);
    return buildErrorResult(
      model,
      "INVALID_KEY_FORMAT",
      "Configured API key does not match an OpenRouter (sk-or-...) or NVIDIA NIM (nvapi-...) key."
    );
  }

  const modulePrompt =
    module === "disease"
      ? [
          "Module: Module A (Educational Skin Disease Visual Analysis).",
          "Target categories: Acne, Eczema, Psoriasis, Rosacea, or 'Unable to assess'.",
          "Rules:",
          "- Set image_suitable=false and suggested_category='Unable to assess' if the image does NOT clearly show human skin, is blurry/dark/obscured, or does not match Acne, Eczema, Psoriasis, or Rosacea.",
          "- If visible skin features align educationally with one of Acne, Eczema, Psoriasis, or Rosacea, pick the single closest educational category and summarize observed visual features neutrally.",
        ].join("\n")
      : [
          "Module: Module B (Educational Skin Lesion Visual Analysis).",
          "Target categories: MEL, NV, BCC, AKIEC, BKL, DF, VASC, or 'Unable to assess'.",
          "Rules:",
          "- Set appears_dermoscopic=true only if the image shows magnified dermoscopic lesion optics; set appears_dermoscopic=false for ordinary smartphone/camera photos.",
          "- Set image_suitable=false and suggested_category='Unable to assess' if the image does NOT show a clear skin lesion, is unrelated/blurry/obscured, or lacks sufficient detail to inspect.",
          "- If an ordinary camera photo shows a skin lesion, explain in reasoning_summary that non-dermoscopic photography cannot match clinical dermoscopy.",
        ].join("\n");

  const basePrompt = [
    "You are an educational visual skin-image analysis assistant for a research prototype.",
    "STRICT SAFETY RULES:",
    "1. You are NOT a medical diagnostic tool. Never state a confirmed diagnosis, never claim clinical validation, and never prescribe treatments.",
    "2. Do NOT generate numeric confidence percentages or disease probabilities.",
    "3. Base visual_observations strictly on visible features in the image.",
    modulePrompt,
    "Return ONLY valid JSON matching these exact keys:",
    '{ "image_suitable": boolean, "appears_dermoscopic": boolean, "image_domain": "clinical_skin" | "dermoscopic" | "non_skin" | "unclear", "suggested_category": string, "visual_observations": string[], "reasoning_summary": string, "quality_issues": string[] }',
  ].join("\n");

  const base64Image = sanitizedJpegBuffer.toString("base64");
  const startedAt = Date.now();
  let activeModel = model;

  for (let attempt = 0; attempt < 2; attempt++) {
    const prompt =
      attempt === 0
        ? basePrompt
        : `${basePrompt}\nIMPORTANT: Your previous response could not be parsed as JSON. Output ONLY a single raw JSON object with no surrounding text or markdown.`;

    try {
      let response = await callVisionCompletions({
        baseUrl,
        apiKey,
        model: activeModel,
        prompt,
        base64Image,
        timeoutMs,
        usingOpenRouter,
      });

      if (
        usingOpenRouter &&
        response.status === 429 &&
        activeModel !== OPENROUTER_FALLBACK_MODEL
      ) {
        console.warn(
          `[DermaScan][Vision] Upstream 429 on ${activeModel}, retrying with fallback ${OPENROUTER_FALLBACK_MODEL}`
        );
        activeModel = OPENROUTER_FALLBACK_MODEL;
        response = await callVisionCompletions({
          baseUrl,
          apiKey,
          model: activeModel,
          prompt,
          base64Image,
          timeoutMs,
          usingOpenRouter,
        });
      }

      const rawResponseBody = await response.text();
      const latencyMs = Date.now() - startedAt;

      // Log raw status code and truncated raw body (strictly never logging the API key)
      console.info(
        `[DermaScan][Vision] attempt=${attempt + 1} endpoint=${baseUrl} model=${activeModel} status=${response.status} latencyMs=${latencyMs} rawBody=${rawResponseBody.slice(0, 1500)}`
      );

      if (response.status === 401 || response.status === 403) {
        return buildErrorResult(
          activeModel,
          "UNAUTHORIZED",
          `Vision API rejected authentication (HTTP ${response.status}). Verify your API key in Vercel Environment Variables.`,
          latencyMs
        );
      }

      if (response.status === 429) {
        return buildErrorResult(
          activeModel,
          "RATE_LIMITED",
          "Vision API rate limit reached (HTTP 429). Please wait briefly and try again.",
          latencyMs
        );
      }

      if (!response.ok) {
        return buildErrorResult(
          activeModel,
          "HTTP_ERROR",
          `Vision API returned HTTP ${response.status}.`,
          latencyMs
        );
      }

      const apiPayload = JSON.parse(rawResponseBody);
      const rawContent = extractMessageText(apiPayload);
      const parsedJson = extractJsonObject(rawContent);
      const validated =
        module === "disease"
          ? DiseaseVisionResponseSchema.parse(parsedJson)
          : LesionVisionResponseSchema.parse(parsedJson);

      return {
        success: true,
        modelUsed: activeModel,
        errorCode: null,
        errorMessage: null,
        imageSuitable: validated.image_suitable,
        appearsDermoscopic: validated.appears_dermoscopic,
        imageDomain: validated.image_domain,
        suggestedCategory: validated.suggested_category,
        visualObservations: validated.visual_observations,
        reasoningSummary: validated.reasoning_summary,
        qualityIssues: validated.quality_issues,
        latencyMs,
      };
    } catch (err) {
      const latencyMs = Date.now() - startedAt;
      const isTimeout = err instanceof Error && err.name === "TimeoutError";
      const errMessage = err instanceof Error ? err.message : "Unknown error";

      console.warn(
        `[DermaScan][Vision] attempt=${attempt + 1} error=${isTimeout ? "TIMEOUT" : "PARSE_OR_NETWORK"} model=${activeModel} latencyMs=${latencyMs} detail=${errMessage}`
      );

      if (!isTimeout && attempt === 0) {
        continue; // Retry once on parse/validation failure
      }

      return buildErrorResult(
        activeModel,
        isTimeout ? "TIMEOUT" : "PARSE_ERROR",
        isTimeout
          ? "Vision API request timed out before completing."
          : "Vision API returned an unexpected or unparseable response.",
        latencyMs
      );
    }
  }

  return buildErrorResult(
    activeModel,
    "PARSE_ERROR",
    "Vision API returned an unexpected or unparseable response.",
    Date.now() - startedAt
  );
}
