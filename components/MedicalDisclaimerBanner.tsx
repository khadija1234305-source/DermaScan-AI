import { AlertTriangle } from "lucide-react";

interface MedicalDisclaimerBannerProps {
  compact?: boolean;
  domainWarning?: string;
}

export function MedicalDisclaimerBanner({
  compact = false,
  domainWarning,
}: MedicalDisclaimerBannerProps) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 text-amber-950 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-1.5 text-sm">
          <p className="font-semibold text-amber-900">
            Academic Educational Prototype — Not for Clinical Diagnosis
          </p>
          {!compact && (
            <p className="text-amber-900/90 leading-relaxed">
              DermaScan AI does not provide a medical diagnosis, prescribe treatments, or
              reassure against malignancy. Model scores (when weights are loaded) are raw
              mathematical outputs, not disease probabilities. Consult a board-certified
              dermatologist for any concerning, changing, or symptomatic skin finding.
            </p>
          )}
          {domainWarning && (
            <p className="rounded-xl bg-white/80 border border-amber-200/80 px-3 py-2 text-xs font-medium text-amber-900">
              {domainWarning}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
