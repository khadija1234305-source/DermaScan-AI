import { z } from "zod";
import type {
  AnalysisModule,
  NvidiaErrorCode,
  NvidiaVisionResult,
  SkinStatus,
} from "./types";

const NVIDIA_DIRECT_BASE_URL = "https://integrate.api.nvidia.com/v1";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const DEFAULT_NVIDIA_MODEL = "google/gemma-3-12b-it";
const DEFAULT_OPENROUTER_MODEL = "nvidia/nemotron-3.5-super-vl:free";
const OPENROUTER_FALLBACK_MODELS = [
  "nvidia/nemotron-3.5-super-vl:free",
  "nvidia/nemotron-3.5-super-vl",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
];
const BROKEN_OR_UNSTABLE_OPENROUTER_MODELS = new Set([
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
]);

const StringListField = z
  .union([z.array(z.string()), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return [];
    const arr = Array.isArray(val) ? val : [val];
    return arr.map((s) => String(s).trim()).filter(Boolean).slice(0, 8);
  });

const SkinStatusSchema = z
  .string()
  .optional()
  .default("issue_detected")
  .transform((val): SkinStatus => {
    const lower = val.trim().toLowerCase();
    if (lower.includes("healthy") || lower.includes("normal") || lower.includes("clear")) {
      return "healthy";
    }
    if (lower.includes("unable") || lower.includes("unclear") || lower.includes("non_skin")) {
      return "unable_to_assess";
    }
    return "issue_detected";
  });

const LesionCategorySchema = z
  .string()
  .trim()
  .min(1)
  .transform((val) => {
    const upper = val.toUpperCase();
    const allowed = ["MEL", "NV", "BCC", "AKIEC", "BKL", "DF", "VASC"];
    for (const code of allowed) {
      if (upper === code || upper.includes(code)) return code;
    }
    return "Unable to assess";
  });

function makeVisionResponseSchema(isLesion: boolean) {
  return z.object({
    image_suitable: z.boolean().default(true),
    appears_dermoscopic: z.boolean().default(false),
    image_domain: z
      .enum(["clinical_skin", "dermoscopic", "non_skin", "unclear"])
      .catch("unclear")
      .default("unclear"),
    skin_status: SkinStatusSchema,
    detected_condition: z
      .string()
      .trim()
      .optional()
      .default("")
      .transform((val) => val.slice(0, 140)),
    suggested_category: isLesion
      ? LesionCategorySchema
      : z
          .string()
          .trim()
          .min(1)
          .max(120)
          .catch("Skin Condition"),
    skin_type: z
      .string()
      .trim()
      .optional()
      .default("Not specified")
      .transform((val) => val.slice(0, 80) || "Not specified"),
    severity: z
      .string()
      .trim()
      .optional()
      .default("Mild")
      .transform((val) => val.slice(0, 60) || "Mild"),
    possible_conditions: StringListField,
    visual_observations: StringListField.refine(
      (arr) => arr.length >= 1,
      "At least one visual observation is required."
    ),
    reasoning_summary: z.string().trim().min(1).max(1500),
    recommended_solutions: StringListField,
    helpful_ingredients: StringListField,
    things_to_avoid: StringListField,
    when_to_see_doctor: z
      .string()
      .trim()
      .optional()
      .default("")
      .transform((val) => val.slice(0, 700)),
    quality_issues: StringListField,
  });
}

const DiseaseVisionResponseSchema = makeVisionResponseSchema(false);
const LesionVisionResponseSchema = makeVisionResponseSchema(true);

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

  // Map legacy/unstable defaults cleanly to a verified working OpenRouter NVIDIA VL model
  let model = explicitModel || (usingOpenRouter ? DEFAULT_OPENROUTER_MODEL : DEFAULT_NVIDIA_MODEL);
  if (
    usingOpenRouter &&
    (model === DEFAULT_NVIDIA_MODEL || BROKEN_OR_UNSTABLE_OPENROUTER_MODELS.has(model))
  ) {
    model = DEFAULT_OPENROUTER_MODEL;
  }

  const timeoutMs = Math.max(
    8000,
    Number.parseInt(process.env.NVIDIA_REQUEST_TIMEOUT_MS ?? "38000", 10) || 38000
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

      const matchedModel =
        models.find((m) => m.id === model) ||
        models.find((m) => OPENROUTER_FALLBACK_MODELS.includes(m.id ?? ""));
      const effectiveModel = matchedModel?.id ?? model;
      const supportsImage = matchedModel?.architecture?.input_modalities
        ? matchedModel.architecture.input_modalities.includes("image")
        : null;

      return {
        configured: true,
        provider,
        keyFormatValid: true,
        reachable: true,
        selectedVisionModel: effectiveModel,
        selectedModelAvailable: models.length === 0 ? true : Boolean(matchedModel),
        selectedModelSupportsImage: supportsImage,
        availableModelsCount: models.length,
        error:
          supportsImage === false
            ? `Selected model ${effectiveModel} does not declare image input modality.`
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
      temperature: 0.15,
      max_tokens: 2800,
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

function isRetryableUpstreamStatus(status: number): boolean {
  return [400, 404, 429, 500, 502, 503, 504].includes(status);
}

/**
 * Sends a sanitized JPEG image (max 1024px) strictly server-side to the configured Vision API,
 * supports multi-model OpenRouter NVIDIA VL fallback, parses wrapped JSON robustly,
 * and returns detected skin conditions, observations, and personalized skincare solutions.
 */
export async function analyzeSkinImageWithNvidia(
  sanitizedJpegBuffer: Buffer,
  module: AnalysisModule,
  userNotes?: string | null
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

  const cleanedNotes = userNotes?.trim().slice(0, 500) || "";
  const noteContext = cleanedNotes
    ? `User symptom note: "${cleanedNotes}". Factor both the visible image and the user's description into your observations and care guidance.`
    : "No additional user text note provided.";

  const modulePrompt =
    module === "disease"
      ? [
          "Module: Comprehensive Skin Condition, Skin Type & Care Solution Screening.",
          "Scope: Detect ANY visible skin condition, skin type issue, or healthy skin state—including Dry Skin / Xerosis, Dry or Flaky Patches, Oily / Sebum-Prone Skin, Combination Skin, Acne, Eczema / Atopic Dermatitis, Contact Dermatitis / Allergic Rash, Psoriasis, Rosacea, Fungal Infection (Tinea / Ringworm), Seborrheic Dermatitis, Hyperpigmentation / Dark Spots / Melasma, Hives / Urticaria, Folliculitis, Sunburn, Keratosis Pilaris, Healthy / Normal Skin, or any other visible skin issue.",
          "Rules:",
          "- If the image clearly shows human skin, ALWAYS set image_suitable=true and image_domain='clinical_skin'.",
          "- If skin looks balanced and healthy without obvious lesions/rashes, set skin_status='healthy', detected_condition='Healthy / Normal Appearing Skin', suggested_category='Healthy Skin', severity='None', and still provide daily maintenance care tips.",
          "- If any issue is visible (for example: dry flaky patch, redness, acne bumps, excess shine/oiliness, scaly plaque, dark spots, rash), set skin_status='issue_detected', name the most accurate primary condition in detected_condition (e.g., 'Dry Skin with Dry Flaky Patch'), map suggested_category to the closest condition label (e.g. 'Dry Skin', 'Oily Skin', 'Acne', 'Eczema', 'Psoriasis', 'Rosacea', 'Contact Dermatitis', 'Fungal Infection', 'Seborrheic Dermatitis', 'Hyperpigmentation', 'Hives', 'Folliculitis', 'Sunburn', or the specific condition name), and list up to 4 differential possibilities in possible_conditions.",
          "- Provide 3 to 5 concise, practical, gentle skincare & barrier-care solutions in recommended_solutions, 3 to 5 helpful OTC/skincare ingredients in helpful_ingredients, 2 to 4 irritants/habits to avoid in things_to_avoid, and clear red flags in when_to_see_doctor.",
          "- ONLY set image_suitable=false and skin_status='unable_to_assess' if the image does NOT show human skin (e.g., object, document, landscape) or is completely unreadable.",
        ].join("\n")
      : [
          "Module: Pigmented & Vascular Skin Lesion Visual Reference (7-Class Taxonomy).",
          "Target categories for suggested_category: MEL, NV, BCC, AKIEC, BKL, DF, VASC, or 'Unable to assess'.",
          "Rules:",
          "- Set appears_dermoscopic=true only if the image shows magnified dermoscopic optics; set appears_dermoscopic=false for ordinary smartphone/camera photos.",
          "- Set image_suitable=false and skin_status='unable_to_assess' if the image does NOT show a skin spot/lesion or is too obscured to inspect.",
          "- Provide safe non-diagnostic care guidance (e.g. sun protection, monitoring ABCDE changes, avoiding home removal) and emphasize in-person dermatologist dermoscopy.",
        ].join("\n");

  const basePrompt = [
    "You are DermaScan AI, an educational dermatology and skincare visual analysis assistant.",
    "STRICT SAFETY & OUTPUT RULES:",
    "1. Provide educational visual observations and gentle general skincare solutions; clarify this is educational screening, not a confirmed medical diagnosis or prescription.",
    "2. Do NOT generate numeric confidence percentages or disease probabilities.",
    "3. Keep each string concise (1-2 sentences max) so the full JSON object completes cleanly.",
    noteContext,
    modulePrompt,
    "Return ONLY a single raw valid JSON object (no markdown fences) with these exact keys:",
    '{ "image_suitable": boolean, "appears_dermoscopic": boolean, "image_domain": "clinical_skin" | "dermoscopic" | "non_skin" | "unclear", "skin_status": "healthy" | "issue_detected" | "unable_to_assess", "detected_condition": string, "suggested_category": string, "skin_type": string, "severity": "None" | "Mild" | "Moderate" | "Needs Prompt Attention" | "Unknown", "possible_conditions": string[], "visual_observations": string[], "reasoning_summary": string, "recommended_solutions": string[], "helpful_ingredients": string[], "things_to_avoid": string[], "when_to_see_doctor": string, "quality_issues": string[] }',
  ].join("\n");

  const base64Image = sanitizedJpegBuffer.toString("base64");
  const startedAt = Date.now();

  const candidateModels = usingOpenRouter
    ? Array.from(new Set([model, ...OPENROUTER_FALLBACK_MODELS]))
    : [model];

  let lastErrorCode: NvidiaErrorCode = "HTTP_ERROR";
  let lastErrorMessage = "Vision API request failed.";
  let activeModel = candidateModels[0];

  for (let idx = 0; idx < candidateModels.length; idx++) {
    activeModel = candidateModels[idx];

    for (let attempt = 0; attempt < 2; attempt++) {
      const prompt =
        attempt === 0
          ? basePrompt
          : `${basePrompt}\nIMPORTANT: Output ONLY a single compact valid JSON object with no prose or markdown.`;

      try {
        const response = await callVisionCompletions({
          baseUrl,
          apiKey,
          model: activeModel,
          prompt,
          base64Image,
          timeoutMs,
          usingOpenRouter,
        });

        const rawResponseBody = await response.text();
        const latencyMs = Date.now() - startedAt;

        console.info(
          `[DermaScan][Vision] model=${activeModel} attempt=${attempt + 1} status=${response.status} latencyMs=${latencyMs} rawBody=${rawResponseBody.slice(0, 1200)}`
        );

        if (response.status === 401 || response.status === 403) {
          return buildErrorResult(
            activeModel,
            "UNAUTHORIZED",
            `Vision API rejected authentication (HTTP ${response.status}). Verify NVIDIA_API_KEY in Vercel Environment Variables.`,
            latencyMs
          );
        }

        if (!response.ok) {
          lastErrorCode = response.status === 429 ? "RATE_LIMITED" : "HTTP_ERROR";
          lastErrorMessage =
            response.status === 429
              ? "Vision API rate limit reached (HTTP 429). Please wait briefly and try again."
              : `Vision API returned HTTP ${response.status} on ${activeModel}.`;

          if (isRetryableUpstreamStatus(response.status) && idx < candidateModels.length - 1) {
            console.warn(
              `[DermaScan][Vision] HTTP ${response.status} on ${activeModel}, falling back to next model`
            );
            break; // try next candidate model immediately
          }

          return buildErrorResult(activeModel, lastErrorCode, lastErrorMessage, latencyMs);
        }

        const apiPayload = JSON.parse(rawResponseBody);
        const rawContent = extractMessageText(apiPayload);
        const parsedJson = extractJsonObject(rawContent);
        const validated =
          module === "disease"
            ? DiseaseVisionResponseSchema.parse(parsedJson)
            : LesionVisionResponseSchema.parse(parsedJson);

        const resolvedCondition =
          validated.detected_condition || validated.suggested_category || "Skin Observation";

        return {
          success: true,
          modelUsed: activeModel,
          errorCode: null,
          errorMessage: null,
          imageSuitable: validated.image_suitable,
          appearsDermoscopic: validated.appears_dermoscopic,
          imageDomain: validated.image_domain,
          skinStatus: validated.skin_status,
          suggestedCategory: validated.suggested_category,
          detectedCondition: resolvedCondition,
          skinType: validated.skin_type,
          severity: validated.severity,
          possibleConditions: validated.possible_conditions,
          visualObservations: validated.visual_observations,
          reasoningSummary: validated.reasoning_summary,
          recommendedSolutions: validated.recommended_solutions,
          helpfulIngredients: validated.helpful_ingredients,
          thingsToAvoid: validated.things_to_avoid,
          whenToSeeDoctor: validated.when_to_see_doctor || null,
          qualityIssues: validated.quality_issues,
          latencyMs,
        };
      } catch (err) {
        const latencyMs = Date.now() - startedAt;
        const isTimeout = err instanceof Error && err.name === "TimeoutError";
        const errMessage = err instanceof Error ? err.message : "Unknown error";

        console.warn(
          `[DermaScan][Vision] model=${activeModel} attempt=${attempt + 1} error=${isTimeout ? "TIMEOUT" : "PARSE_OR_NETWORK"} latencyMs=${latencyMs} detail=${errMessage}`
        );

        lastErrorCode = isTimeout ? "TIMEOUT" : "PARSE_ERROR";
        lastErrorMessage = isTimeout
          ? "Vision API request timed out before completing."
          : "Vision API returned an unexpected or unparseable response.";

        if (!isTimeout && attempt === 0) {
          continue; // retry once on same model if JSON parse failed
        }

        if (idx < candidateModels.length - 1) {
          break; // try next fallback model
        }

        return buildErrorResult(activeModel, lastErrorCode, lastErrorMessage, latencyMs);
      }
    }
  }

  return buildErrorResult(
    activeModel,
    lastErrorCode,
    lastErrorMessage,
    Date.now() - startedAt
  );
}
