"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Eye,
  Info,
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
  const isAssessed = payload.assessmentStatus === "assessed";
  const isUnable = payload.assessmentStatus === "unable_to_assess";
  const isApiError = payload.assessmentStatus === "api_error";
  const qualityPassed = payload.preprocessingSummary.passesBasicQuality;

  return (
    <div className="space-y-6">
      {/* Primary AI Skin Analysis Result Dashboard Card */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {/* Top Dashboard Bar */}
        <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-violet-50/50 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              AI Skin Analysis Result
            </h2>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-200/70">
              {payload.module === "disease"
                ? "Module A: Skin Disease Analysis"
                : "Module B: Skin Lesion Analysis"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                qualityPassed
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {qualityPassed ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              Image Quality: {qualityPassed ? "Passed" : "Needs Attention"}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-500">
              ID: {payload.requestId.slice(0, 8)}
            </span>
          </div>
        </div>

        {/* Main Body */}
        <div className="p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4 flex-1">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    isAssessed
                      ? "bg-teal-100 text-teal-800"
                      : isUnable
                      ? "bg-amber-100 text-amber-900"
                      : "bg-rose-100 text-rose-900"
                  }`}
                >
                  {isAssessed && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {isUnable && <AlertTriangle className="h-3.5 w-3.5" />}
                  {isApiError && <XCircle className="h-3.5 w-3.5" />}
                  {isAssessed
                    ? "NVIDIA Vision Educational Observation"
                    : isUnable
                    ? "Unable to Assess"
                    : "NVIDIA Vision API Error"}
                </span>
              </div>

              {isAssessed && payload.predictedCategory && (
                <div className="space-y-3 rounded-2xl border border-teal-100 bg-teal-50/40 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        AI-Observed Educational Category
                      </p>
                      <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
                        {payload.predictedCategory.label}
                      </p>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs text-slate-600 border border-teal-100">
                      {payload.nvidiaAnalysis.modelUsed}
                    </span>
                  </div>
                  {payload.nvidiaAnalysis.reasoningSummary && (
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {payload.nvidiaAnalysis.reasoningSummary}
                    </p>
                  )}
                </div>
              )}

              {isUnable && (
                <div className="space-y-2 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4">
                  <h3 className="text-lg font-bold text-slate-900">
                    Unable to Assess Uploaded Image
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {payload.unableToAssessReason}
                  </p>
                </div>
              )}

              {isApiError && (
                <div className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                  <h3 className="text-lg font-bold text-slate-900">
                    NVIDIA Vision API Request Failed
                  </h3>
                  <p className="text-sm text-rose-900 leading-relaxed">
                    {payload.apiErrorReason}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    No fake predictions or simulated confidence scores were generated. Check
                    your server <code className="font-mono">NVIDIA_API_KEY</code> and network
                    connectivity, then retry.
                  </p>
                </div>
              )}

              {/* Observed Visual Features from NVIDIA Vision API */}
              {payload.nvidiaAnalysis.visualObservations.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Visual Observations Returned by NVIDIA Vision API
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-sm text-slate-700">
                    {payload.nvidiaAnalysis.visualObservations.map((obs) => (
                      <li key={obs}>{obs}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Uploaded Image Preview */}
            {imagePreviewUrl && (
              <div className="w-full sm:w-48 shrink-0">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreviewUrl}
                    alt="Uploaded skin analysis preview"
                    className="h-40 w-full object-cover"
                  />
                  <div className="border-t border-slate-100 bg-white px-3 py-1.5 text-[11px] text-slate-500 flex items-center justify-between">
                    <span>
                      {payload.preprocessingSummary.width}×{payload.preprocessingSummary.height}
                    </span>
                    <span>EXIF stripped</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {showOpenFullResultsLink && (
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Analyzed {new Date(payload.analyzedAt).toLocaleString()} • Zero server image retention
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
      </div>

      {/* Educational Information */}
      {payload.educationalInfo ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-teal-700">
            <BookOpen className="h-5 w-5" />
            <h3 className="text-base font-bold text-slate-900">
              Educational Information: {payload.educationalInfo.code}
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
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-teal-700">
              <BookOpen className="h-4 w-4" />
              <h3 className="text-sm font-bold text-slate-900">
                Educational Skin Library Reference
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Explore visual features and differentials for all Skin Disease and Skin Lesion
              educational categories.
            </p>
          </div>
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:border-teal-300 hover:text-teal-700 transition shrink-0"
          >
            Browse Library
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Image Quality Status & NVIDIA API Diagnostics */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-teal-700">
              <Eye className="h-5 w-5" />
              <h3 className="text-base font-bold text-slate-900">
                Image Quality Status
              </h3>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                qualityPassed
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {qualityPassed ? "Suitable Optics" : "Optical Warning"}
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">Dimensions</dt>
              <dd className="font-mono font-semibold text-slate-800">
                {payload.preprocessingSummary.width}×{payload.preprocessingSummary.height}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">EXIF Metadata</dt>
              <dd className="font-mono font-semibold text-slate-800">Stripped</dd>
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
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 space-y-1">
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
                NVIDIA Vision API Telemetry
              </h3>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                payload.nvidiaAnalysis.success
                  ? "bg-teal-50 text-teal-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {payload.nvidiaAnalysis.success ? "Completed" : payload.nvidiaAnalysis.errorCode ?? "Skipped"}
            </span>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5 text-sm text-slate-700 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Model:</span>
              <span className="font-mono font-medium text-slate-800">
                {payload.nvidiaAnalysis.modelUsed ?? "not invoked"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Detected Domain:</span>
              <span className="font-mono font-medium text-slate-800">
                {payload.nvidiaAnalysis.imageDomain}
              </span>
            </div>
            {payload.nvidiaAnalysis.latencyMs !== null && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Response Latency:</span>
                <span className="font-mono font-medium text-slate-800">
                  {payload.nvidiaAnalysis.latencyMs} ms
                </span>
              </div>
            )}
            {payload.nvidiaAnalysis.errorMessage && (
              <p className="text-xs text-rose-700 border-t border-slate-200 pt-2">
                {payload.nvidiaAnalysis.errorMessage}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Dermatologist Consultation Recommendation + Clean Unobtrusive Safety Notice */}
      <div className="rounded-3xl border border-teal-200/80 bg-teal-50/40 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">
              Dermatologist Consultation Recommendation
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {payload.consultationGuidance}
            </p>
          </div>
        </div>

        <div className="border-t border-teal-200/60 pt-3 flex items-start gap-2 text-xs text-slate-600">
          <Info className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
          <p className="leading-relaxed">{payload.medicalDisclaimer}</p>
        </div>
      </div>
    </div>
  );
}
