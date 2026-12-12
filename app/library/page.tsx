"use client";

import { useMemo, useState } from "react";
import { BookOpen, Microscope, Search, Sparkles, Stethoscope } from "lucide-react";
import { DISEASE_CLASSES, LESION_CLASSES } from "@/lib/ai/model-metadata";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";

type FilterMode = "all" | "disease" | "lesion";

export default function LibraryPage() {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [query, setQuery] = useState("");

  const totalCount = DISEASE_CLASSES.length + LESION_CLASSES.length;

  const combined = useMemo(() => {
    const diseaseItems = DISEASE_CLASSES.map((c) => ({
      ...c,
      module: "disease" as const,
      moduleLabel: "Skin Condition & Care",
    }));
    const lesionItems = LESION_CLASSES.map((c) => ({
      ...c,
      module: "lesion" as const,
      moduleLabel: "Pigmented Lesion Reference",
    }));

    const pool =
      filter === "disease"
        ? diseaseItems
        : filter === "lesion"
        ? lesionItems
        : [...diseaseItems, ...lesionItems];

    const q = query.trim().toLowerCase();
    if (!q) return pool;
    return pool.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.educationalOverview.toLowerCase().includes(q)
    );
  }, [filter, query]);

  return (
    <div className="surface-grid py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-3 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
            <BookOpen className="h-3.5 w-3.5" />
            Educational Dermatology Reference
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Educational Skin Library
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            Explore visual patterns, practical care solutions, helpful ingredients, and
            dermatologist guidance across {DISEASE_CLASSES.length} common skin conditions and{" "}
            {LESION_CLASSES.length} lesion reference classes.
          </p>
        </div>

        <MedicalDisclaimerBanner compact />

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `All Categories (${totalCount})` },
                { id: "disease", label: `Skin Conditions (${DISEASE_CLASSES.length})` },
                { id: "lesion", label: `Lesion Reference (${LESION_CLASSES.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  filter === tab.id
                    ? "bg-teal-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dry skin, acne, eczema..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {combined.map((item) => (
            <article
              key={`${item.module}-${item.code}`}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      item.module === "disease"
                        ? "bg-teal-50 text-teal-700"
                        : "bg-violet-50 text-violet-700"
                    }`}
                  >
                    {item.module === "disease" ? (
                      <Sparkles className="h-3.5 w-3.5" />
                    ) : (
                      <Microscope className="h-3.5 w-3.5" />
                    )}
                    {item.moduleLabel}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
                    {item.code}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">{item.label}</h2>
                  <p className="mt-1 text-sm font-medium text-slate-600">
                    {item.shortDescription}
                  </p>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.educationalOverview}
                </p>

                <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100 space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Typical Visual Features
                  </p>
                  <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                    {item.typicalVisualFeatures.map((feat) => (
                      <li key={feat}>{feat}</li>
                    ))}
                  </ul>
                </div>

                {item.careSolutions.length > 0 && (
                  <div className="rounded-2xl bg-emerald-50/40 p-3.5 border border-emerald-100 space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                      General Care Solutions
                    </p>
                    <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                      {item.careSolutions.slice(0, 3).map((sol) => (
                        <li key={sol}>{sol}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-3.5 text-xs text-teal-950 flex items-start gap-2">
                <Stethoscope className="h-4 w-4 shrink-0 text-teal-700 mt-0.5" />
                <span>{item.consultationGuidance}</span>
              </div>
            </article>
          ))}
        </div>

        {combined.length === 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No educational entries matched your search filter.
          </div>
        )}
      </div>
    </div>
  );
}
