import { Info, ShieldAlert } from "lucide-react";

interface MedicalDisclaimerBannerProps {
  compact?: boolean;
  domainWarning?: string;
}

export function MedicalDisclaimerBanner({
  compact = false,
  domainWarning,
}: MedicalDisclaimerBannerProps) {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 px-4 py-3 text-slate-700">
        <div className="flex items-start gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-teal-700 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <span className="font-semibold text-slate-900">
              Educational Research Notice:
            </span>{" "}
            {compact
              ? "DermaScan AI is an academic research prototype, not a medical diagnostic device. Consult a board-certified dermatologist for clinical evaluation."
              : "DermaScan AI is an academic educational research prototype and is not a medical diagnostic device. It does not confirm diagnoses, prescribe treatment, or replace evaluation by a qualified dermatologist."}
          </div>
        </div>
      </div>

      {domainWarning && (
        <div className="rounded-2xl border border-violet-200 bg-violet-50/70 px-4 py-3 text-violet-950">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-violet-700 mt-0.5" />
            <p className="text-xs font-medium leading-relaxed">{domainWarning}</p>
          </div>
        </div>
      )}
    </div>
  );
}
