"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { FileCheck2, Microscope, Sparkles, Trash2 } from "lucide-react";
import { AnalysisResultCard } from "@/components/AnalysisResultCard";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import {
  clearLatestAnalysisSession,
  loadLatestAnalysisSession,
  subscribeAnalysisSession,
} from "@/lib/client/session-results";

const emptySubscribe = () => () => {};

export default function ResultsPage() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const sessionEntry = useSyncExternalStore(
    subscribeAnalysisSession,
    loadLatestAnalysisSession,
    () => null
  );

  return (
    <div className="surface-grid min-h-[calc(100vh-12rem)] py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 ring-1 ring-violet-200">
              <FileCheck2 className="h-3.5 w-3.5" />
              Ephemeral Browser Session View
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Analysis Results
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Results are held only in your current browser tab session and are never persisted
              on the server.
            </p>
          </div>

          {hydrated && sessionEntry && (
            <button
              type="button"
              onClick={clearLatestAnalysisSession}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Session Result
            </button>
          )}
        </div>

        <MedicalDisclaimerBanner compact />

        {!hydrated ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading current session result...
          </div>
        ) : sessionEntry ? (
          <AnalysisResultCard
            payload={sessionEntry.payload}
            imagePreviewUrl={sessionEntry.imageDataUrl}
            showOpenFullResultsLink={false}
          />
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-violet-50 text-teal-700">
              <FileCheck2 className="h-7 w-7" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="text-xl font-bold text-slate-900">
                No Active Analysis in This Session
              </h2>
              <p className="text-sm text-slate-600">
                Run an image through Module A (Skin Disease) or Module B (HAM10000 Dermoscopic
                Lesion) to view its complete educational breakdown here.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/analyze/disease"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition"
              >
                <Sparkles className="h-4 w-4" />
                Skin Disease Analysis
              </Link>
              <Link
                href="/analyze/lesion"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition"
              >
                <Microscope className="h-4 w-4" />
                Skin Lesion Analysis
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
