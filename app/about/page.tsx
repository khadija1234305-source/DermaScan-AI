import Link from "next/link";
import { ArrowRight, Cpu, Layers, Lock, ShieldAlert } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";

export default function AboutPage() {
  return (
    <div className="surface-grid py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
            System Architecture & Methodology
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            About DermaScan AI
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
            DermaScan AI is an academic educational research prototype demonstrating a
            streamlined full-stack Node.js and TypeScript workflow with Sharp image
            sanitization and server-side NVIDIA Vision API integration.
          </p>
        </div>

        <MedicalDisclaimerBanner />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-teal-700">
              <Layers className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                Two Dedicated Analysis Modules
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Module A evaluates Acne, Eczema, Psoriasis, Rosacea, and Unable to assess.
              Module B covers the 7-class skin lesion taxonomy (MEL, NV, BCC, AKIEC, BKL,
              DF, VASC) with explicit warnings regarding non-dermoscopic photography.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-violet-700">
              <Cpu className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                Direct NVIDIA Vision Integration
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Uploaded images are sanitized in memory via Sharp and sent directly to a
              supported multimodal NVIDIA Vision model (<code className="font-mono text-xs">google/gemma-3-12b-it</code>{" "}
              by default) using server-side Next.js API routes. No local model weight files
              are required.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-teal-700">
              <Lock className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                Zero Persistence & Secure Keys
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Images remain strictly in Node.js request memory with EXIF metadata stripped.
              <code className="font-mono text-xs"> NVIDIA_API_KEY</code> is never exposed to
              browser code, logged, or returned in API responses.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-amber-700">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                Non-Diagnostic Honesty
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              General-purpose vision-language models are not clinically validated medical
              classifiers. DermaScan AI never fabricates confidence percentages or claims a
              confirmed clinical diagnosis.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/analyze/disease"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition"
          >
            Try Skin Disease Analysis
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Browse Educational Library
          </Link>
        </div>
      </div>
    </div>
  );
}
