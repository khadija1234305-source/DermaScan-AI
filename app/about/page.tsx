import Link from "next/link";
import { ArrowRight, Cpu, Database, GitBranch, Layers, ShieldAlert } from "lucide-react";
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
            DermaScan AI is an academic educational research prototype demonstrating how a
            full-stack Node.js and TypeScript healthcare web application can orchestrate image
            sanitization, vision-language domain screening, and modular MobileNetV2 ONNX
            classifiers safely.
          </p>
        </div>

        <MedicalDisclaimerBanner />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-teal-700">
              <Layers className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                Strict Module Separation
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Module A (Acne, Eczema, Psoriasis, Rosacea, Unclassified) and Module B
              (HAM10000: MEL, NV, BCC, AKIEC, BKL, DF, VASC) are implemented as independent
              inference pipelines with separate metadata, class mappings, and API endpoints.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-violet-700">
              <Database className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                HAM10000 Lesion-Level Splits
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              HAM10000 frequently contains multiple dermoscopic photographs of the same
              pigmented lesion (<code className="font-mono text-xs">lesion_id</code>). Our
              documented training specification enforces patient/lesion-grouped splits so
              duplicate views never leak between training and evaluation sets.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-teal-700">
              <Cpu className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                Role of NVIDIA NIM vs. MobileNetV2 ONNX
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              General-purpose vision-language models available through NVIDIA NIM are never
              represented as clinically validated dermatology classifiers. Instead, NVIDIA NIM
              performs server-side image suitability and domain screening (such as catching
              ordinary smartphone photos uploaded to Module B), while classification is
              reserved for dedicated MobileNetV2 ONNX models.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-violet-700">
              <GitBranch className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">
                Serverless & External Inference Readiness
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Because Vercel serverless functions enforce strict bundle-size and memory
              ceilings, <code className="font-mono text-xs">onnx-runner.ts</code> supports both
              local <code className="font-mono text-xs">onnxruntime-node</code> execution and
              dedicated external inference endpoints via{" "}
              <code className="font-mono text-xs">DISEASE_INFERENCE_URL</code> and{" "}
              <code className="font-mono text-xs">LESION_INFERENCE_URL</code>.
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-amber-700">
            <ShieldAlert className="h-5 w-5" />
            <h2 className="text-lg font-bold text-slate-900">
              Honest Training & Validation Disclosure
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            No unverified or fabricated weights are bundled in the repository. Until trained
            MobileNetV2 ONNX weights and held-out evaluation reports are provided, both
            classification modules honestly report{" "}
            <code className="font-mono text-xs">model_not_loaded</code> and never fabricate
            predictions or confidence scores.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/analyze/disease"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition"
            >
              Try Module A
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/library"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Browse Educational Library
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
