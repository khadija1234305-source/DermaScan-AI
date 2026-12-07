"use client";

import { useEffect, useState, type ChangeEvent, type DragEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileImage,
  Loader2,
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
}

interface HealthModuleSummary {
  ready: boolean;
  status: string;
  details: string;
}

const MAX_CLIENT_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const MODULE_META = {
  disease: {
    badge: "Module A • Clinical Skin Condition Baseline",
    title: "Skin Disease Image Analysis",
    subtitle:
      "Independent 5-class educational architecture targeting Acne, Eczema, Psoriasis, Rosacea, and Unclassified skin presentations.",
    endpoint: "/api/analyze/disease",
    classes: ["Acne", "Eczema", "Psoriasis", "Rosacea", "Unclassified"],
    domainNote:
      "Upload clear, well-lit visible skin photographs. Images are processed in memory with EXIF metadata stripped and never stored.",
    icon: Sparkles,
    accentClass: "from-teal-600 to-teal-700",
    pillClass: "bg-teal-50 text-teal-700 ring-teal-200",
  },
  lesion: {
    badge: "Module B • HAM10000 Dermoscopic Research Baseline",
    title: "Dermoscopic Skin Lesion Analysis",
    subtitle:
      "Independent 7-class HAM10000 architecture targeting MEL, NV, BCC, AKIEC, BKL, DF, and VASC dermoscopic lesion categories.",
    endpoint: "/api/analyze/lesion",
    classes: ["MEL", "NV", "BCC", "AKIEC", "BKL", "DF", "VASC"],
    domainNote:
      "CRITICAL DOMAIN WARNING: HAM10000 contains magnified dermoscopic images and must NOT be presented as trained for ordinary smartphone skin photographs.",
    icon: Microscope,
    accentClass: "from-violet-600 to-teal-600",
    pillClass: "bg-violet-50 text-violet-700 ring-violet-200",
  },
} as const;

export function AnalysisWorkspace({ module }: AnalysisWorkspaceProps) {
  const meta = MODULE_META[module];
  const Icon = meta.icon;

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResponsePayload | null>(null);
  const [moduleHealth, setModuleHealth] = useState<HealthModuleSummary | null>(null);
  const [nvidiaReachable, setNvidiaReachable] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setModuleHealth(data?.modules?.[module] ?? null);
        setNvidiaReachable(Boolean(data?.nvidiaApi?.reachable));
      })
      .catch(() => {
        // Ignore transient health check failure
      });
    return () => {
      cancelled = true;
    };
  }, [module]);

  function handleSelectedFile(selected: File | null) {
    setApiError(null);
    setResult(null);

    if (!selected) {
      setFile(null);
      setPreviewUrl(null);
      setValidationError(null);
      return;
    }

    if (!ALLOWED_TYPES.has(selected.type)) {
      setValidationError(
        "Unsupported file format. Please upload a JPEG, PNG, or WebP image."
      );
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    if (selected.size > MAX_CLIENT_BYTES) {
      setValidationError(
        `File size (${(selected.size / (1024 * 1024)).toFixed(2)} MB) exceeds the 4.0 MB limit.`
      );
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    setValidationError(null);
    setFile(selected);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(selected);
  }

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    handleSelectedFile(e.target.files?.[0] ?? null);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragActive(false);
    handleSelectedFile(e.dataTransfer.files?.[0] ?? null);
  }

  async function handleAnalyze() {
    if (!file) {
      setValidationError("Please select an image before running analysis.");
      return;
    }

    setLoading(true);
    setApiError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(meta.endpoint, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      // 200 (classified / unable_to_assess) and 503 (model_unavailable) both carry structured payload
      if (response.ok || (response.status === 503 && data?.assessmentStatus === "model_unavailable")) {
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

  return (
    <div className="surface-grid min-h-[calc(100vh-12rem)] py-10 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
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
              href={module === "disease" ? "/analyze/lesion" : "/analyze/disease"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700 transition"
            >
              Switch to {module === "disease" ? "Module B (Lesion)" : "Module A (Disease)"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Module Readiness Status Strip */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">ONNX Classifier Status</p>
            <div className="mt-1.5 flex items-center gap-2">
              {moduleHealth === null ? (
                <span className="text-sm font-semibold text-slate-500">Checking...</span>
              ) : moduleHealth.ready ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  <span className="text-sm font-semibold text-teal-700">Weights Loaded</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-violet-600" />
                  <span className="text-sm font-semibold text-violet-800">
                    Not Ready (Awaiting ONNX Weights)
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">NVIDIA Suitability Gate</p>
            <div className="mt-1.5 flex items-center gap-2">
              {nvidiaReachable === null ? (
                <span className="text-sm font-semibold text-slate-500">Checking...</span>
              ) : nvidiaReachable ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  <span className="text-sm font-semibold text-teal-700">
                    Server-Side API Connected
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-semibold text-amber-800">
                    Fallback (Local Sharp Checks)
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Target Categories ({meta.classes.length})</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {meta.classes.map((cls) => (
                <span
                  key={cls}
                  className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700"
                >
                  {cls}
                </span>
              ))}
            </div>
          </div>
        </div>

        <MedicalDisclaimerBanner
          domainWarning={module === "lesion" ? meta.domainNote : undefined}
        />

        {/* Upload & Preview Panel */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">1. Upload Image</h2>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                <ShieldCheck className="h-4 w-4" />
                EXIF stripped • Never saved
              </span>
            </div>

            <label
              htmlFor="skin-upload-input"
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                dragActive
                  ? "border-teal-500 bg-teal-50/70"
                  : "border-slate-300 bg-slate-50/50 hover:border-teal-400 hover:bg-teal-50/30"
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-100 to-violet-100 text-teal-700 mb-3">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                Click to browse or drag & drop an image here
              </p>
              <p className="mt-1 text-xs text-slate-500">
                JPEG, PNG, or WebP • Max 4.0 MB • Min 128×128 px
              </p>
              <input
                id="skin-upload-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onFileInputChange}
                className="sr-only"
              />
            </label>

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
                    Running Pipeline...
                  </>
                ) : (
                  <>
                    <Icon className="h-4 w-4" />
                    Analyze Image
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Preview Box */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">2. Image Preview</h2>
              {file && (
                <button
                  type="button"
                  onClick={() => handleSelectedFile(null)}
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
                    className="h-56 w-full object-contain bg-slate-50"
                  />
                </div>
                <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 flex items-center justify-between">
                  <span className="truncate font-medium text-slate-800 max-w-[200px]">
                    {file.name}
                  </span>
                  <span className="font-mono">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/70 p-8 text-center min-h-[220px]">
                <FileImage className="h-10 w-10 text-slate-300 mb-2" />
                <p className="text-sm font-medium text-slate-500">No image selected</p>
                <p className="text-xs text-slate-400 mt-1">
                  Your image preview will appear here prior to server processing.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Result Area */}
        {result && (
          <section className="space-y-4 pt-2" aria-live="polite">
            <h2 className="text-2xl font-bold text-slate-900">3. Analysis Output</h2>
            <AnalysisResultCard payload={result} imagePreviewUrl={previewUrl} />
          </section>
        )}
      </div>
    </div>
  );
}
