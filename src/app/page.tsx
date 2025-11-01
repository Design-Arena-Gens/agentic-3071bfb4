"use client";

import { useMemo, useState } from "react";
import { KeywordUploader } from "@/components/KeywordUploader";
import { FiltersPanel } from "@/components/FiltersPanel";
import { CompanyTargetsForm } from "@/components/CompanyTargetsForm";
import { NewsResultsTable } from "@/components/NewsResultsTable";
import { NewsletterConfigurator } from "@/components/NewsletterConfigurator";
import {
  CompanyTarget,
  KeywordSet,
  NewsCategory,
  NewsItem,
  NewsResponse,
  SopCategory,
} from "@/lib/types";

export default function Home() {
  const [keywordSets, setKeywordSets] = useState<KeywordSet[]>([]);
  const [manualKeywords, setManualKeywords] = useState<string[]>([]);
  const [companyTargets, setCompanyTargets] = useState<CompanyTarget[]>([]);
  const [useAiExpansion, setUseAiExpansion] = useState(true);
  const [timeWindowDays, setTimeWindowDays] = useState(30);
  const [minAuthentic, setMinAuthentic] = useState(60);
  const [minMarketImpact, setMinMarketImpact] = useState(40);
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [sopCategories, setSopCategories] = useState<SopCategory[]>([]);
  const [maxItems, setMaxItems] = useState(120);
  const [results, setResults] = useState<NewsItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedItems = useMemo(
    () => results.filter((item) => selectedIds.includes(item.id)),
    [results, selectedIds],
  );

  const totalSignals = useMemo(() => results.length, [results]);
  const regulatorySignals = useMemo(
    () => results.filter((item) => item.category === "Regulatory").length,
    [results],
  );
  const clinicalSignals = useMemo(
    () => results.filter((item) => item.category === "Clinical").length,
    [results],
  );
  const highImpactSignals = useMemo(
    () => results.filter((item) => item.scores.marketImpact >= 75).length,
    [results],
  );

  async function runAggregation() {
    setIsLoading(true);
    setError(null);
    try {
      const payload = {
        keywordSets,
        manualKeywords,
        companyTargets,
        useAiExpansion,
        timeWindowDays,
        maxItems,
      };
      const response = await fetch("/api/query-news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to aggregate news feeds");
      }

      const data = (await response.json()) as NewsResponse;
      setResults(data.items);
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      setError("Unable to gather biosimilar updates. Try adjusting your inputs.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sky-400">Biosimilar intelligence desk</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-50 sm:text-4xl">
              SOP-aligned news monitoring & delivery
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-400">
              Upload biosimilar SOP keyword frameworks, encapsulate company sources, and orchestrate filtered newsletters driven by credibility and market impact scoring.
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Signals harvested</span>
              <span className="text-xl font-semibold text-white">{totalSignals}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Regulatory alerts</span>
              <span className="font-semibold text-sky-300">{regulatorySignals}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Clinical updates</span>
              <span className="font-semibold text-emerald-300">{clinicalSignals}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">High impact</span>
              <span className="font-semibold text-amber-300">{highImpactSignals}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 lg:grid lg:grid-cols-[360px_1fr] lg:gap-8">
        <aside className="space-y-8">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-slate-50">SOP keyword intelligence</h2>
            <p className="mt-2 text-xs text-slate-400">
              Orchestrate biosimilar terminology by SOP category to drive a precise monitoring blueprint.
            </p>
            <div className="mt-4">
              <KeywordUploader
                onKeywordSetsChange={setKeywordSets}
                onManualKeywordsChange={setManualKeywords}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-slate-50">Company & asset targeting</h2>
            <p className="mt-2 text-xs text-slate-400">
              Layer in owned sources and disclosure hubs for priority manufacturers and portfolio partners.
            </p>
            <div className="mt-4">
              <CompanyTargetsForm value={companyTargets} onChange={setCompanyTargets} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-slate-50">Advanced filters</h2>
            <p className="mt-2 text-xs text-slate-400">
              Surface only the stories aligned with your SOP horizon, timing expectations, and risk posture.
            </p>
            <div className="mt-4">
              <FiltersPanel
                timeWindowDays={timeWindowDays}
                onTimeWindowChange={setTimeWindowDays}
                minAuthentic={minAuthentic}
                onMinAuthenticChange={setMinAuthentic}
                minMarketImpact={minMarketImpact}
                onMinMarketImpactChange={setMinMarketImpact}
                categories={categories}
                onCategoriesChange={setCategories}
                sopCategories={sopCategories}
                onSopCategoriesChange={setSopCategories}
                useAiExpansion={useAiExpansion}
                onUseAiExpansionChange={setUseAiExpansion}
                maxItems={maxItems}
                onMaxItemsChange={setMaxItems}
              />
            </div>
          </section>
        </aside>

        <section className="mt-10 space-y-8 lg:mt-0">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Real-time biosimilar monitoring</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Execute a combined sweep across web search, AI expansion, and company disclosures.
                </p>
              </div>
              <div className="flex flex-col gap-2 md:flex-row md:items-center">
                {error && <p className="text-xs text-rose-400">{error}</p>}
                <button
                  type="button"
                  onClick={runAggregation}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center rounded-md bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700"
                >
                  {isLoading ? "Scanning feeds..." : "Run monitoring"}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            {results.length === 0 && !isLoading ? (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-12 text-center text-sm text-slate-400">
                Upload your SOP-aligned keywords, add company sources, and launch a monitoring cycle to populate insights here.
              </div>
            ) : (
              <NewsResultsTable
                items={results}
                minAuthentic={minAuthentic}
                minMarketImpact={minMarketImpact}
                categories={categories}
                sopCategories={sopCategories}
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
              />
            )}

            <NewsletterConfigurator selectedItems={selectedItems} />
          </div>
        </section>
      </main>
    </div>
  );
}
