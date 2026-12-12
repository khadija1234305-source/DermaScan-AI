import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Cpu,
  Layers,
  Microscope,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { AnalysisWorkspace } from "@/components/AnalysisWorkspace";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload & Describe",
    description:
      "Upload any skin photo (JPEG, PNG, WebP) and optionally describe symptoms like dryness, patches, oiliness, or itching.",
    icon: Upload,
  },
  {
    step: "02",
    title: "Sharp Sanitization",
    description:
      "EXIF metadata is stripped automatically in memory, oversized photos are resized safely, and zero photos are saved.",
    icon: Layers,
  },
  {
    step: "03",
    title: "NVIDIA Vision AI",
    description:
      "Server-side Node.js routes call a verified multimodal NVIDIA Vision model with automatic fallback for reliable output.",
    icon: Cpu,
  },
  {
    step: "04",
    title: "Detection & Solution",
    description:
      "Get detected skin issues (Dry Skin, Oily Skin, Acne, Eczema, Psoriasis, Fungal, Healthy Skin & more) plus a tailored care plan.",
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  return (
    <div className="surface-grid">
      {/* Compact Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50/80 px-3.5 py-1 text-xs font-semibold text-teal-800">
              <Activity className="h-3.5 w-3.5 text-teal-600" />
              Full-Stack Node.js • NVIDIA Vision API • Instant Skin Detection & Solutions
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.12]">
              Detect Skin Issues & Get{" "}
              <span className="bg-gradient-to-r from-teal-600 to-violet-600 bg-clip-text text-transparent">
                Tailored Care Solutions
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Upload a photo of your skin to check for dry skin, dry patches, oily skin, acne,
              eczema, psoriasis, rosacea, fungal rashes, dark spots, or healthy skin—with
              step-by-step skincare solutions powered by server-side NVIDIA Vision AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/library"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700 transition"
            >
              <BookOpen className="h-4 w-4" />
              Skin Condition Library
            </Link>
            <Link
              href="/analyze/lesion"
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-semibold text-violet-800 hover:bg-violet-100 transition"
            >
              <Microscope className="h-4 w-4" />
              Lesion / Mole Check
            </Link>
          </div>
        </div>
      </section>

      {/* Immediate Interactive Skin Analyzer */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200/90 bg-slate-50/50 p-5 sm:p-7 shadow-xs">
          <AnalysisWorkspace module="disease" embedded />
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
                How It Works
              </p>
              <h2 className="text-2xl font-bold text-slate-900">
                Four-Stage Server-Side Validation & Vision Pipeline
              </h2>
            </div>
            <Link
              href="/analyze/disease"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
            >
              <Sparkles className="h-4 w-4" />
              Dedicated Full-Screen Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-teal-700 shadow-xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Medical Disclaimer */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <MedicalDisclaimerBanner />
      </section>
    </div>
  );
}
