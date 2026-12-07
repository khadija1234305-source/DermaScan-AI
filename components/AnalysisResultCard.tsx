"use client";

import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Eye,
  ShieldAlert,
  Stethoscope,
  XCircle,
} from "lucide-react";
import type { AnalysisResponsePayload } from "@/lib/ai/types";

interface AnalysisResultCardProps {
  payload: AnalysisResponsePayload;
  imagePreviewUrl?: string | null;
  showOpenFullResultsLink?: boolean;
}

export function AnalysisResultCard({
  payload,
  imagePreviewUrl,
  showOpenFullResultsLink = true,
}: AnalysisResultCardProps) {
  const isClassified = payload.assessmentStatus === "classified";
  const isUnable = payload.assessmentStatus === "unable_to_assess";
  const isUnavailable = payload.assessmentStatus === "model_unavailable";

  return (
    <div className="space-y-6">
      {/* Primary Status Header Card */}
      <div
        className={`rounded-3xl border p-6 shadow-sm transition-all ${
          isClassified
            ? "border-teal-200 bg-gradient-to-br from-teal-50/70 via-white to-violet-50/40"
            : isUnable
            ? "border-amber-200 bg-gradient-to-br from-amber-50/70 via-white to-slate-50"
            : "border-violet-200 bg-gradient-to-br from-violet-50/70 via-white to-slate-50"
        }`}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  isClassified
                    ? "bg-teal-100 text-teal-800"
                    : isUnable
                    ? "bg-amber-100 text-amber-900"
                    : "bg-violet-100 text-violet-900"
                }`}
              >
                {isClassified && <CheckCircle2 className="h-3.5 w-3.5" />}
                {isUnable && <AlertTriangle className="h-3.5 w-3.5" />}
                {isUnavailable && <Cpu className="h-3.5 w-3.5" />}
                {isClassified
                  ? "Educational Category Assigned"
                  : isUnable
                  ? "Unable to Assess"
                  : "Module Not Ready — Model Weights Unavailable"}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {payload.module === "disease"
                  ? "Module A: Skin Disease"
                  : "Module B: HAM10000 Lesion"}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-[11px] text-slate-500">
                ID: {payload.requestId.slice(0, 8)}
              </span>
            </div>

            {isClassified && payload.predictedClass && (
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Predicted Educational Category
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {payload.predictedClass.label}
                </h2>
                {payload.modelScore !== null && (
                  <p className="text-sm text-slate-600">
                    {payload.scoreLabel}:{" "}
                    <span className="font-mono font-semibold text-teal-700">
                      {(payload.modelScore * 100).toFixed(1)}%
                    </span>{" "}
                    <span className="text-xs text-slate-500">
                      (raw mathematical output, not clinical probability)
                    </span>
                  </p>
                )}
              </div>
            )}

            {isUnable && (
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Unable to Assess Uploaded Image
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {payload.unableToAssessReason}
                </p>
              </div>
            )}

            {isUnavailable && (
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Classifier Model Not Loaded (Honest Unavailability State)
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {payload.modelUnavailableReason}
                </p>
                <div className="rounded-2xl border border-violet-200/80 bg-white/90 p-3.5 text-xs text-slate-600">
                  Sharp preprocessing, EXIF stripping, and NVIDIA suitability screening executed
                  normally. Per strict scientific safety rules, DermaScan AI never fabricates
                  predictions or random confidence scores when trained MobileNetV2 ONNX weights
                  are absent.
                </div>
              </div>
            )}
          </div>

          {imagePreviewUrl && (
            <div className="w-full sm:w-44 shrink-0">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreviewUrl}
                  alt="Sanitized uploaded preview"
                  className="h-36 w-full object-cover"
                />
                <div className="border-t border-slate-100 px-3 py-1.5 text-[11px] text-slate-500 flex items-center justify-between">
                  <span>{payload.preprocessingSummary.width}×{payload.preprocessingSummary.height}</span>
                  <span>EXIF stripped</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {showOpenFullResultsLink && (
          <div className="mt-5 pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Processed at {new Date(payload.analyzedAt).toLocaleString()} • Zero server image retention
            </span>
            <Link
              href="/results"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Open Full Results View
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Candidate Scores (only rendered when real ONNX model ran) */}
      {payload.topCandidates.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Model Output Distribution (Raw Softmax Scores)
            </h3>
            <span className="text-xs font-medium text-slate-500">
              Not disease probability
            </span>
          </div>
          <div className="space-y-3">
            {payload.topCandidates.map((cand) => (
              <div key={cand.code} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800">{cand.label}</span>
                  <span className="font-mono text-xs font-semibold text-teal-700">
                    {(cand.modelScore * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-violet-500 transition-all"
                    style={{ width: `${Math.min(100, Math.max(2, cand.modelScore * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Educational Information (when classified) */}
      {payload.educationalInfo && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-teal-700">
            <BookOpen className="h-5 w-5" />
            <h3 className="text-base font-bold text-slate-900">
              Educational Reference: {payload.educationalInfo.code}
            </h3>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {payload.educationalInfo.educationalOverview}
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Typical Visual Features in Literature
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {payload.educationalInfo.typicalVisualFeatures.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-violet-50/50 p-4 border border-violet-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-700 mb-2">
                Common Clinical Differentials
              </p>
              <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                {payload.educationalInfo.differentialConsiderations.map((diff) => (
                  <li key={diff}>{diff}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Preprocessing & NVIDIA Domain Screening Diagnostics */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-teal-700">
            <Eye className="h-5 w-5" />
            <h3 className="text-base font-bold text-slate-900">
              Sharp Image Preprocessing & Quality
            </h3>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Dimensions</dt>
              <dd className="font-mono font-semibold text-slate-800">
                {payload.preprocessingSummary.width}×{payload.preprocessingSummary.height}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Tensor Input</dt>
              <dd className="font-mono font-semibold text-slate-800">1×3×224×224</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Brightness / Contrast</dt>
              <dd className="font-mono font-semibold text-slate-800">
                {payload.preprocessingSummary.brightnessMean} / {payload.preprocessingSummary.contrastStd}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Sharpness Proxy</dt>
              <dd className="font-mono font-semibold text-slate-800">
                {payload.preprocessingSummary.sharpnessProxy}
              </dd>
            </div>
          </dl>
          {payload.preprocessingSummary.qualityWarnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
              {payload.preprocessingSummary.qualityWarnings.map((w) => (
                <p key={w}>• {w}</p>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-violet-700">
              <Cpu className="h-5 w-5" />
              <h3 className="text-base font-bold text-slate-900">
                NVIDIA VLM Domain & Quality Gate
              </h3>
            </div>
            <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-medium text-violet-700">
              {payload.screening.performed ? "Screened" : "Skipped / Fallback"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Non-diagnostic pre-inference gate ({payload.screening.modelUsed ?? "not invoked"})
          </p>
          <div className="rounded-2xl bg-slate-50 p-3.5 text-sm text-slate-700 space-y-2">
            <div className="flex items-center gap-2 font-medium">
              {payload.screening.suitableForModule === true && (
                <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
              )}
              {payload.screening.suitableForModule === false && (
                <XCircle className="h-4 w-4 text-amber-600 shrink-0" />
              )}
              {payload.screening.suitableForModule === null && (
                <AlertCircle className="h-4 w-4 text-slate-500 shrink-0" />
              )}
              <span>
                Detected Domain:{" "}
                <span className="font-mono text-xs">{payload.screening.imageDomain}</span>
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{payload.screening.reason}</p>
            {payload.screening.visualObservation && (
              <p className="text-xs text-slate-500 border-t border-slate-200 pt-2">
                Visual note: {payload.screening.visualObservation}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Consultation Guidance & Medical Disclaimer */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-teal-200 bg-teal-50/50 p-6 space-y-2">
          <div className="flex items-center gap-2 text-teal-800">
            <Stethoscope className="h-5 w-5" />
            <h3 className="text-base font-bold">Dermatologist Consultation Guidance</h3>
          </div>
          <p className="text-sm text-teal-950/90 leading-relaxed">
            {payload.consultationGuidance}
          </p>
        </div>

        <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 space-y-2">
          <div className="flex items-center gap-2 text-amber-800">
            <ShieldAlert className="h-5 w-5" />
            <h3 className="text-base font-bold">Medical Safety Disclaimer</h3>
          </div>
          <p className="text-sm text-amber-950/90 leading-relaxed">
            {payload.medicalDisclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
