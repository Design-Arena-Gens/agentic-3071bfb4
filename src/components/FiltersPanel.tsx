"use client";

import { ChangeEvent } from "react";
import { NewsCategory, SopCategory } from "@/lib/types";

const CATEGORY_OPTIONS: NewsCategory[] = [
  "Regulatory",
  "Clinical",
  "Commercial",
  "Legal",
  "Manufacturing",
  "Research",
  "Corporate",
  "Other",
];

const SOP_OPTIONS: SopCategory[] = [
  "Regulatory Compliance",
  "Clinical Oversight",
  "Manufacturing & Quality",
  "Market Intelligence",
  "Stakeholder Communications",
  "Risk & Safety Management",
  "Other",
];

type FiltersPanelProps = {
  timeWindowDays: number;
  onTimeWindowChange: (value: number) => void;
  minAuthentic: number;
  onMinAuthenticChange: (value: number) => void;
  minMarketImpact: number;
  onMinMarketImpactChange: (value: number) => void;
  categories: NewsCategory[];
  onCategoriesChange: (values: NewsCategory[]) => void;
  sopCategories: SopCategory[];
  onSopCategoriesChange: (values: SopCategory[]) => void;
  useAiExpansion: boolean;
  onUseAiExpansionChange: (value: boolean) => void;
  maxItems: number;
  onMaxItemsChange: (value: number) => void;
};

export function FiltersPanel({
  timeWindowDays,
  onTimeWindowChange,
  minAuthentic,
  onMinAuthenticChange,
  minMarketImpact,
  onMinMarketImpactChange,
  categories,
  onCategoriesChange,
  sopCategories,
  onSopCategoriesChange,
  useAiExpansion,
  onUseAiExpansionChange,
  maxItems,
  onMaxItemsChange,
}: FiltersPanelProps) {
  function toggleCategory(category: NewsCategory) {
    if (categories.includes(category)) {
      onCategoriesChange(categories.filter((item) => item !== category));
    } else {
      onCategoriesChange([...categories, category]);
    }
  }

  function toggleSopCategory(category: SopCategory) {
    if (sopCategories.includes(category)) {
      onSopCategoriesChange(sopCategories.filter((item) => item !== category));
    } else {
      onSopCategoriesChange([...sopCategories, category]);
    }
  }

  function handleSliderChange(
    event: ChangeEvent<HTMLInputElement>,
    callback: (value: number) => void,
  ) {
    callback(Number(event.target.value));
  }

  return (
    <div className="space-y-6 text-sm text-slate-200">
      <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Retrieval cadence</span>
          <span className="text-xs text-slate-400">Last {timeWindowDays} days</span>
        </div>
        <input
          type="range"
          min={1}
          max={120}
          value={timeWindowDays}
          onChange={(event) => handleSliderChange(event, onTimeWindowChange)}
          className="mt-3 w-full accent-sky-500"
        />
        <p className="mt-2 text-xs text-slate-400">
          Control how far back the system looks when monitoring biosimilar news streams.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-lg border border-slate-700 bg-slate-900/60 p-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
            Authenticity threshold
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={minAuthentic}
            onChange={(event) => handleSliderChange(event, onMinAuthenticChange)}
            className="mt-3 w-full accent-emerald-500"
          />
          <p className="mt-2 text-xs text-slate-400">
            Filter by source credibility, governance signals, and validation strength.
          </p>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
            Market impact threshold
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={minMarketImpact}
            onChange={(event) => handleSliderChange(event, onMinMarketImpactChange)}
            className="mt-3 w-full accent-violet-500"
          />
          <p className="mt-2 text-xs text-slate-400">
            Highlight material events like approvals, launches, pricing shifts, and supply alerts.
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold">AI keyword expansion</span>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={useAiExpansion}
              onChange={(event) => onUseAiExpansionChange(event.target.checked)}
              className="peer sr-only"
            />
            <div className="h-5 w-10 rounded-full bg-slate-700 peer-checked:bg-sky-500"></div>
            <span className="absolute left-1 top-1 h-3 w-3 rounded-full bg-white transition peer-checked:translate-x-5" />
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Automatically extend search terms with AI-derived synonyms and adjacent signals.
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Result volume</span>
          <span className="text-xs text-slate-400">Max {maxItems} stories</span>
        </div>
        <input
          type="range"
          min={20}
          max={250}
          step={10}
          value={maxItems}
          onChange={(event) => handleSliderChange(event, onMaxItemsChange)}
          className="mt-3 w-full accent-amber-500"
        />
        <p className="mt-2 text-xs text-slate-400">
          Tune how many items are harvested across web, company, and AI-driven channels.
        </p>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
        <p className="font-semibold">Focus areas</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {CATEGORY_OPTIONS.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => toggleCategory(category)}
              className={`rounded-md border px-3 py-2 text-left text-xs transition ${
                categories.includes(category)
                  ? "border-sky-400 bg-sky-500/20 text-sky-200"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4">
        <p className="font-semibold">SOP pathways</p>
        <div className="mt-3 grid grid-cols-1 gap-2">
          {SOP_OPTIONS.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => toggleSopCategory(category)}
              className={`rounded-md border px-3 py-2 text-left text-xs transition ${
                sopCategories.includes(category)
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
