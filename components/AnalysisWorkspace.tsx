"use client";

import { useEffect, useState, type ChangeEvent, type DragEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileImage,
  Loader2,
  MessageSquareText,
  Microscope,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import type { AnalysisModule, AnalysisResponsePayload } from "@/lib/ai/types";
import { saveLatestAnalysisSession } from "@/lib/client/session-results";
import { AnalysisResultCard } from "./AnalysisResultCard";
import { MedicalDisclaimerBanner } from "./MedicalDisclaimerBanner";

interface AnalysisWorkspaceProps {
  module: AnalysisModule;
  embedded?: boolean;
}

interface HealthResponseSummary {
  nvidiaApi?: {
    configured: boolean;
    keyFormatValid?: boolean;
    reachable: boolean;
    visionModel?: string;
    visionModelAvailable?: boolean;
    error?: string | null;
  };
  modules?: Record<
    AnalysisModule,
    {
      ready: boolean;
      provider: string;
      classes: string[];
    }
  >;
}

const MAX_CLIENT_BYTES = 4 * 1024 * 1024;
const AUTO_COMPRESS_THRESHOLD_BYTES = 3.2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const QUICK_NOTE_CHIPS = [
  "My skin is dry and has a patch on it",
  "Oily skin with breakouts or blackheads",
  "Itchy red rash or flaky skin",
  "Dark spots or uneven skin tone",
];

const MODULE_META = {
  disease: {
    badge: "All Skin Conditions & Care Solutions",
    title: "AI Skin Condition & Care Analyzer",
    subtitle:
      "Upload any skin photo to detect skin issues (Dry Skin, Dry Patches, Oily Skin, Acne, Eczema, Psoriasis, Rosacea, Fungal Rashes, Hyperpigmentation, Healthy Skin & more) and receive a tailored care solution.",
    endpoint: "/api/analyze/disease",
    classes: [
      "Dry Skin",
      "Dry Patches",
      "Oily Skin",
      "Acne",
      "Eczema",
      "Psoriasis",
      "Rosacea",
      "Fungal / Tinea",
      "Contact Dermatitis",
      "Hyperpigmentation",
      "Healthy Skin",
    ],
    domainNote:
      "Upload a clear, evenly lit photo of your skin area. Large smartphone photos are optimized automatically, EXIF metadata is stripped, and images are never saved.",
    icon: Sparkles,
    accentClass: "from-teal-600 to-teal-700",
    pillClass: "bg-teal-50 text-teal-700 ring-teal-200",
  },
  lesion: {
    badge: "Module B • Skin Lesion & Mole Check",
    title: "Skin Lesion Image Analysis",
    subtitle:
      "Server-side NVIDIA Vision API analysis covering educational pigmented/vascular lesion references: MEL, NV, BCC, AKIEC, BKL, DF, VASC.",
    endpoint: "/api/analyze/lesion",
    classes: ["MEL", "NV", "BCC", "AKIEC", "BKL", "DF", "VASC"],
    domainNote:
      "Dermoscopic Context Notice: Clinical lesion evaluation requires dermatoscope optics and biopsy when indicated; smartphone photography cannot replace dermoscopy.",
    icon: Microscope,
    accentClass: "from-violet-600 to-teal-600",
    pillClass: "bg-violet-50 text-violet-700 ring-violet-200",
  },
} as const;

async function optimizeOversizedImage(selected: File): Promise<File> {
  if (selected.size <= AUTO_COMPRESS_THRESHOLD_BYTES) {
    return selected;
  }

  const bitmapUrl = URL.createObjectURL(selected);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image for optimization."));
      el.src = bitmapUrl;
    });

    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const targetW = Math.max(128, Math.round(img.width * scale));
    const targetH = Math.max(128, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return selected;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", 0.9)
    );
    if (!blob) return selected;

    const cleanName = selected.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], cleanName, { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function AnalysisWorkspace({
  module: initialModule,
  embedded = false,
}: AnalysisWorkspaceProps) {
  const [activeModule, setActiveModule] = useState<AnalysisModule>(initialModule);
  const meta = MODULE_META[activeModule];
  const Icon = meta.icon;

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState<string>("");
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [optimizationNote, setOptimizationNote] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResponsePayload | null>(null);
  const [health, setHealth] = useState<HealthResponseSummary | null>(null);

  useEffect(() => {
    setActiveModule(initialModule);
  }, [initialModule]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: HealthResponseSummary) => {
        if (!cancelled) setHealth(data);
      })
      .catch(() => {
        // Ignore transient health check failure
      });
    return () => {
      cancelled = true;
    };
  }, [activeModule]);

  const nvidiaReachable = health ? Boolean(health.nvidiaApi?.reachable) : null;

  async function handleSelectedFile(rawSelected: File | null) {
    setApiError(null);
    setResult(null);
    setOptimizationNote(null);

    if (!rawSelected) {
      setFile(null);
      setPreviewUrl(null);
      setValidationError(null);
      return;
    }

    if (!ALLOWED_TYPES.has(rawSelected.type)) {
      setValidationError(
        "Unsupported file format. Please upload a JPEG, PNG, or WebP image."
      );
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    let preparedFile = rawSelected;
    if (rawSelected.size > AUTO_COMPRESS_THRESHOLD_BYTES) {
      try {
        preparedFile = await optimizeOversizedImage(rawSelected);
        if (preparedFile.size < rawSelected.size) {
          setOptimizationNote(
            `Optimized high-resolution upload from ${(rawSelected.size / (1024 * 1024)).toFixed(1)} MB to ${(preparedFile.size / (1024 * 1024)).toFixed(1)} MB.`
          );
        }
      } catch {
        // Fall through to size check below
      }
    }

    if (preparedFile.size > MAX_CLIENT_BYTES) {
      setValidationError(
        `File size (${(preparedFile.size / (1024 * 1024)).toFixed(2)} MB) exceeds the 4.0 MB limit.`
      );
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    setValidationError(null);
    setFile(preparedFile);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(preparedFile);
  }

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    void handleSelectedFile(e.target.files?.[0] ?? null);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragActive(false);
    void handleSelectedFile(e.dataTransfer.files?.[0] ?? null);
  }

  async function handleAnalyze() {
    if (!file) {
      setValidationError("Please upload or select a skin photo before running analysis.");
      return;
    }

    setLoading(true);
    setApiError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);
      if (notes.trim()) {
        formData.append("notes", notes.trim());
      }

      const response = await fetch(meta.endpoint, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok || data?.assessmentStatus === "api_error") {
        const payload = data as AnalysisResponsePayload;
        setResult(payload);
        saveLatestAnalysisSession({
          imageDataUrl: previewUrl,
          fileName: file.name,
          payload,
        });
      } else {
        setApiError(data?.error || `Analysis failed with HTTP ${response.status}.`);
      }
    } catch {
      setApiError("Network error while communicating with the analysis server.");
    } finally {
      setLoading(false);
    }
  }

  const content = (
    <div className="space-y-6">
      {/* Header or Embedded Mode Switcher */}
      {embedded ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {meta.title}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{meta.subtitle}</p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 shrink-0 self-start">
            <button
              type="button"
              onClick={() => {
                setActiveModule("disease");
                setResult(null);
                setApiError(null);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeModule === "disease"
                  ? "bg-teal-600 text-white shadow-xs"
                  : "text-slate-700 hover:text-teal-700"
              }`}
            >
              Skin Conditions & Solutions
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveModule("lesion");
                setResult(null);
                setApiError(null);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeModule === "lesion"
                  ? "bg-violet-600 text-white shadow-xs"
                  : "text-slate-700 hover:text-violet-700"
              }`}
            >
              Mole / Lesion Check
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2.5 max-w-3xl">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${meta.pillClass}`}
            >
              <Icon className="h-3.5 w-3.5" />
              {meta.badge}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {meta.title}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">{meta.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={activeModule === "disease" ? "/analyze/lesion" : "/analyze/disease"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700 transition"
            >
              Switch to{" "}
              {activeModule === "disease"
                ? "Module B (Lesion / Mole)"
                : "Module A (All Skin Conditions)"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Service Status Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">NVIDIA Vision API</p>
          <div className="mt-1.5 flex items-center gap-2">
            {nvidiaReachable === null ? (
              <span className="text-sm font-semibold text-slate-500">Checking...</span>
            ) : nvidiaReachable ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
                <span className="text-sm font-semibold text-teal-700 truncate">
                  Connected ({health?.nvidiaApi?.visionModel})
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                <span className="text-sm font-semibold text-rose-800">
                  {health?.nvidiaApi?.configured && health.nvidiaApi.keyFormatValid === false
                    ? "Invalid NVIDIA_API_KEY Format"
                    : "API Key Missing / Unreachable"}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Backend Pipeline</p>
          <div className="mt-1.5 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
            <span className="text-sm font-semibold text-slate-800">
              Node.js + Sharp + NVIDIA VL
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            {activeModule === "disease" ? "Conditions Covered" : `Target Categories (${meta.classes.length})`}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {meta.classes.slice(0, 6).map((cls) => (
              <span
                key={cls}
                className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700"
              >
                {cls}
              </span>
            ))}
            {activeModule === "disease" && (
              <span className="rounded-md bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-700">
                + All Skin Issues
              </span>
            )}
          </div>
        </div>
      </div>

      <MedicalDisclaimerBanner
        compact
        domainWarning={activeModule === "lesion" ? meta.domainNote : undefined}
      />

      {/* Upload & Preview Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">1. Upload Skin Photo</h3>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
              <ShieldCheck className="h-4 w-4" />
              EXIF stripped • Never saved
            </span>
          </div>

          <label
            htmlFor={`skin-upload-input-${activeModule}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-7 text-center transition-all ${
              dragActive
                ? "border-teal-500 bg-teal-50/70"
                : "border-slate-300 bg-slate-50/50 hover:border-teal-400 hover:bg-teal-50/30"
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-100 to-violet-100 text-teal-700 mb-3">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              Click to browse or drag & drop a skin photo here
            </p>
            <p className="mt-1 text-xs text-slate-500">
              JPEG, PNG, or WebP • Auto-optimizes large phone photos • Min 128×128 px
            </p>
            <input
              id={`skin-upload-input-${activeModule}`}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileInputChange}
              className="sr-only"
            />
          </label>

          {/* Optional Symptom / Skin Description */}
          <div className="space-y-2">
            <label
              htmlFor={`skin-notes-${activeModule}`}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <MessageSquareText className="h-3.5 w-3.5 text-teal-600" />
              Describe your skin concern or symptoms (optional)
            </label>
            <input
              id={`skin-notes-${activeModule}`}
              type="text"
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., My skin is dry and has a flaky patch on my cheek..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
            {activeModule === "disease" && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {QUICK_NOTE_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setNotes(chip)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-800 transition"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            )}
          </div>

          {optimizationNote && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-2.5 text-xs text-teal-900">
              {optimizationNote}
            </div>
          )}

          {validationError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {validationError}
            </div>
          )}

          {apiError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {apiError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500 max-w-md">{meta.domainNote}</p>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!file || loading}
              className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r ${meta.accentClass} px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Skin & Generating Solution...
                </>
              ) : (
                <>
                  <Icon className="h-4 w-4" />
                  Analyze Skin & Get Solution
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preview Box */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">2. Image Preview</h3>
            {file && (
              <button
                type="button"
                onClick={() => void handleSelectedFile(null)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          {previewUrl && file ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Selected skin image preview"
                  className="h-60 w-full object-contain bg-slate-50"
                />
              </div>
              <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 flex items-center justify-between">
                <span className="truncate font-medium text-slate-800 max-w-[200px]">
                  {file.name}
                </span>
                <span className="font-mono">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/70 p-8 text-center min-h-[240px]">
              <FileImage className="h-10 w-10 text-slate-300 mb-2" />
              <p className="text-sm font-medium text-slate-500">No image selected</p>
              <p className="text-xs text-slate-400 mt-1">
                Upload a photo to detect skin issues and generate your care solution.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Result Area */}
      {result && (
        <section className="space-y-4 pt-2" aria-live="polite">
          <AnalysisResultCard payload={result} imagePreviewUrl={previewUrl} />
        </section>
      )}
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <div className="surface-grid min-h-[calc(100vh-12rem)] py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">{content}</div>
    </div>
  );
}
