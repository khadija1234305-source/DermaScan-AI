import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  Microscope,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Validated Upload",
    description:
      "MIME type, magic-byte signatures, and 4 MB size limits are enforced with per-IP rate limiting before decoding.",
    icon: Upload,
  },
  {
    step: "02",
    title: "Sharp Preprocessing",
    description:
      "EXIF metadata is stripped automatically, optical quality is measured, and pixels are normalized into a 224×224 tensor.",
    icon: Layers,
  },
  {
    step: "03",
    title: "NVIDIA Domain Gate",
    description:
      "Server-side NVIDIA NIM vision screening verifies skin visibility and flags non-dermoscopic photos sent to HAM10000.",
    icon: Cpu,
  },
  {
    step: "04",
    title: "Modular ONNX Output",
    description:
      "Independent MobileNetV2 ONNX classifiers evaluate suitability thresholds—never fabricating predictions if weights are absent.",
    icon: ShieldCheck,
  },
];

const TECH_STACK = [
  { name: "Next.js App Router", role: "TypeScript SSR & REST Route Handlers" },
  { name: "Node.js + Zod", role: "Strict server validation & rate limiting" },
  { name: "Sharp", role: "EXIF removal & 224×224 tensor preparation" },
  { name: "NVIDIA NIM API", role: "Server-side image domain & quality gate" },
  { name: "ONNX Runtime", role: "Independent MobileNetV2 inference modules" },
  { name: "Tailwind CSS", role: "Responsive healthcare SaaS interface" },
];

export default function HomePage() {
  return (
    <div className="surface-grid">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-14 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50/80 px-3.5 py-1.5 text-xs font-semibold text-violet-800">
              <Activity className="h-3.5 w-3.5 text-teal-600" />
              Full-Stack Node.js • TypeScript • Dual-Module Dermatology Architecture
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Transparent AI Architecture for{" "}
              <span className="bg-gradient-to-r from-teal-600 to-violet-600 bg-clip-text text-transparent">
                Educational Skin Analysis
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              DermaScan AI is an academic research platform built strictly on Node.js and
              TypeScript. It separates general inflammatory skin photography from HAM10000
              dermoscopic lesion evaluation, pairing Sharp preprocessing and server-side NVIDIA
              domain screening with honest, non-fabricated classifier states.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/analyze/disease"
                className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Sparkles className="h-4 w-4" />
                Skin Disease Module (A)
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/analyze/lesion"
                className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 px-6 py-3.5 text-sm font-semibold text-violet-800 transition hover:bg-violet-100"
              >
                <Microscope className="h-4 w-4" />
                Dermoscopic Lesion Module (B)
              </Link>
              <Link
                href="/library"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
              >
                <BookOpen className="h-4 w-4" />
                Skin Library
              </Link>
            </div>
          </div>

          {/* Right Product Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-200/40 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Safety-First Pipeline
                </span>
                <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700">
                  Zero Image Storage
                </span>
              </div>

              <div className="space-y-3">
                {[
                  "Two strictly isolated classification modules (Disease vs. HAM10000)",
                  "Domain gate blocks ordinary phone photos from dermoscopic HAM10000 claims",
                  "Server-side NVIDIA NIM API key protection (never exposed to browser)",
                  "Honest 'Module Not Ready' & 'Unable to Assess' states—zero fake scores",
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2.5 rounded-2xl bg-slate-50/90 p-3 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-violet-100 bg-violet-50/60 px-4 py-3 text-xs text-violet-900">
                <span className="flex items-center gap-1.5 font-medium">
                  <Lock className="h-3.5 w-3.5 text-violet-700" />
                  EXIF metadata stripped in memory
                </span>
                <Link href="/privacy" className="font-semibold underline hover:text-violet-700">
                  Privacy Specs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Independent AI Analysis Cards */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Independent AI Modules
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Select a Specialized Classification Workspace
          </h2>
          <p className="text-slate-600 max-w-2xl text-sm sm:text-base">
            Each module maintains its own preprocessing checks, domain constraints, class
            taxonomy, and ONNX MobileNetV2 inference contract.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Module A */}
          <div className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition-all hover:border-teal-300 hover:shadow-md flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-200">
                  <Sparkles className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                  Module A • 5 Categories
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Skin Disease Classification
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Educational inflammatory skin condition baseline designed around curated,
                  legally licensed dermatology datasets with an explicit Unclassified fallback
                  for out-of-distribution patterns.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Acne", "Eczema", "Psoriasis", "Rosacea", "Unclassified"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100">
              <span className="text-xs font-mono text-slate-500">POST /api/analyze/disease</span>
              <Link
                href="/analyze/disease"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                Open Module A
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Module B */}
          <div className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition-all hover:border-violet-300 hover:shadow-md flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 ring-1 ring-violet-200">
                  <Microscope className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                  Module B • HAM10000 (7 Classes)
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Skin Lesion Classification (Dermoscopic)
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Built for the HAM10000 pigmented lesion taxonomy using lesion-grouped splits.
                  Strictly scoped to magnified dermoscopic captures—ordinary smartphone skin
                  photographs are flagged as unsuitable.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["MEL", "NV", "BCC", "AKIEC", "BKL", "DF", "VASC"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-violet-50 px-2.5 py-1 font-mono text-xs font-medium text-violet-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100">
              <span className="text-xs font-mono text-slate-500">POST /api/analyze/lesion</span>
              <Link
                href="/analyze/lesion"
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                Open Module B
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Four-Stage Server-Side Validation & Inference Pipeline
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-50 to-violet-50 text-teal-700">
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

      {/* Technology Stack */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Technology Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                100% Node.js & TypeScript Full-Stack Design
              </h2>
            </div>
            <Link
              href="/about"
              className="text-sm font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
            >
              Read Model & Evaluation Docs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TECH_STACK.map((tech) => (
              <div
                key={tech.name}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <h3 className="font-bold text-slate-900">{tech.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{tech.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Medical Disclaimer */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <MedicalDisclaimerBanner />
      </section>
    </div>
  );
}
