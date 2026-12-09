import {
  EyeOff,
  FileWarning,
  Lock,
  Server,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";

const SECURITY_CONTROLS = [
  {
    title: "Zero Server-Side Image Persistence",
    description:
      "Uploaded images are buffered strictly in Node.js request memory during preprocessing and inference. DermaScan AI never writes user skin images to disk, S3, or databases without explicit user consent.",
    icon: EyeOff,
  },
  {
    title: "Automatic EXIF & Location Stripping",
    description:
      "Sharp decodes and re-encodes uploaded images in memory, stripping EXIF camera identifiers, GPS coordinates, and IPTC/XMP metadata prior to any downstream processing.",
    icon: ShieldCheck,
  },
  {
    title: "Server-Side-Only NVIDIA Credentials",
    description:
      "NVIDIA_API_KEY is read exclusively inside Node.js Route Handlers. API keys, tokens, and internal diagnostics are never bundled into browser code, logged, or returned in responses.",
    icon: Lock,
  },
  {
    title: "Strict Upload & Rate-Limit Hardening",
    description:
      "Endpoints enforce 4 MB payload limits, JPEG/PNG/WebP magic-byte verification, minimum resolution checks, request timeouts, and per-IP sliding-window rate limiting.",
    icon: Server,
  },
];

export default function PrivacyAndSafetyPage() {
  return (
    <div className="surface-grid py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Governance, Security & Medical Safety
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Privacy & Medical Safety
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
            DermaScan AI is engineered around privacy-by-default image handling and strict
            scientific honesty regarding what an academic research prototype can and cannot do.
          </p>
        </div>

        <MedicalDisclaimerBanner />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SECURITY_CONTROLS.map((ctrl) => {
            const Icon = ctrl.icon;
            return (
              <div
                key={ctrl.title}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">{ctrl.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {ctrl.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl border border-rose-200 bg-rose-50/50 p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-rose-800">
            <FileWarning className="h-5 w-5" />
            <h2 className="text-xl font-bold">Strict Non-Diagnostic Boundaries</h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-rose-950/90 leading-relaxed">
            <li>
              DermaScan AI <strong>never</strong> claims a confirmed medical diagnosis or
              replaces an in-person dermatologic examination and biopsy.
            </li>
            <li>
              DermaScan AI <strong>never</strong> prescribes medications, topical agents, or
              clinical treatment plans.
            </li>
            <li>
              DermaScan AI <strong>never</strong> reassures users that a pigmented, changing,
              bleeding, or asymmetric lesion is harmless.
            </li>
            <li>
              Outputs from the NVIDIA Vision API are educational visual observations,{" "}
              <strong>not</strong> calibrated clinical probabilities or validated medical
              classifications.
            </li>
            <li>
              HAM10000 (Module B) is trained on dermoscopic imagery and must{" "}
              <strong>never</strong> be treated as valid for ordinary smartphone skin photos.
            </li>
          </ul>
        </div>

        <div className="rounded-3xl border border-teal-200 bg-teal-50/60 p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2 text-teal-800">
            <Stethoscope className="h-5 w-5" />
            <h2 className="text-lg font-bold">When to Consult a Dermatologist</h2>
          </div>
          <p className="text-sm text-teal-950/90 leading-relaxed">
            Seek prompt professional care from a board-certified dermatologist or primary
            care clinician for any skin spot showing asymmetry, border irregularity, multiple
            colors, diameter growth, evolution over time, spontaneous bleeding, crusting,
            non-healing sores, severe pain, or systemic symptoms.
          </p>
        </div>
      </div>
    </div>
  );
}
