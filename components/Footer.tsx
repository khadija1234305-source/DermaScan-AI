import Link from "next/link";
import { Activity, ShieldAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-600 to-violet-600 text-white">
                <Activity className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-slate-900">DermaScan AI</span>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Full-stack Node.js and TypeScript educational dermatology research platform
              combining Sharp preprocessing, NVIDIA NIM domain screening, and modular
              MobileNetV2 ONNX inference pipelines.
            </p>
            <div className="inline-flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900 max-w-lg">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
              <span>
                Educational Research Prototype Only. Not FDA-cleared or clinically validated.
                Never use outputs for medical diagnosis or treatment decisions.
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Analysis Modules
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/analyze/disease" className="hover:text-teal-700 transition">
                  Module A: Skin Disease
                </Link>
              </li>
              <li>
                <Link href="/analyze/lesion" className="hover:text-teal-700 transition">
                  Module B: HAM10000 Lesion
                </Link>
              </li>
              <li>
                <Link href="/results" className="hover:text-teal-700 transition">
                  Results Workspace
                </Link>
              </li>
              <li>
                <Link href="/library" className="hover:text-teal-700 transition">
                  Educational Skin Library
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Governance & API
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/about" className="hover:text-teal-700 transition">
                  Architecture & Datasets
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-teal-700 transition">
                  Privacy & Medical Safety
                </Link>
              </li>
              <li>
                <Link href="/api/health" className="hover:text-teal-700 transition font-mono text-xs">
                  GET /api/health
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>DermaScan AI — Built strictly with Next.js, Node.js, TypeScript, and Tailwind CSS.</p>
          <p>Zero image persistence without explicit consent.</p>
        </div>
      </div>
    </footer>
  );
}
