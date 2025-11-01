"use client";

import { useMemo, useState } from "react";
import { NewsItem, NewsCategory, SopCategory } from "@/lib/types";

const columns = [
  { key: "title", label: "Headline" },
  { key: "category", label: "Category" },
  { key: "sopCategory", label: "SOP" },
  { key: "scores", label: "Scores" },
  { key: "tags", label: "Tags" },
  { key: "publishedAt", label: "Published" },
];

type NewsResultsTableProps = {
  items: NewsItem[];
  minAuthentic: number;
  minMarketImpact: number;
  categories: NewsCategory[];
  sopCategories: SopCategory[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
};

export function NewsResultsTable({
  items,
  minAuthentic,
  minMarketImpact,
  categories,
  sopCategories,
  selectedIds,
  onSelectionChange,
}: NewsResultsTableProps) {
  const [keywordFilter, setKeywordFilter] = useState("");

  const filtered = useMemo(() => {
    const filtersApplied = items
      .filter((item) => item.scores.authentic >= minAuthentic)
      .filter((item) => item.scores.marketImpact >= minMarketImpact)
      .filter((item) =>
        categories.length === 0 ? true : categories.includes(item.category),
      )
      .filter((item) =>
        sopCategories.length === 0 ? true : sopCategories.includes(item.sopCategory),
      );

    if (!keywordFilter.trim()) return filtersApplied;

    const lowered = keywordFilter.toLowerCase();
    return filtersApplied.filter((item) =>
      `${item.title} ${item.summary} ${item.tags.join(" ")}`
        .toLowerCase()
        .includes(lowered),
    );
  }, [items, minAuthentic, minMarketImpact, categories, sopCategories, keywordFilter]);

  function toggleSelection(id: string) {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((existing) => existing !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-200 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-100">
            {filtered.length} curated signals
          </p>
          <p className="text-xs text-slate-400">
            Refine by keyword, company, score, or SOP alignment.
          </p>
        </div>
        <input
          value={keywordFilter}
          onChange={(event) => setKeywordFilter(event.target.value)}
          placeholder="Filter by keyword or tag"
          className="w-full rounded-md border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 md:w-64"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800">
        <table className="min-w-full divide-y divide-slate-800">
          <thead className="bg-slate-900/80">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selectedIds.length === filtered.length}
                  onChange={(event) =>
                    event.target.checked
                      ? onSelectionChange(filtered.map((item) => item.id))
                      : onSelectionChange([])
                  }
                  className="h-4 w-4 rounded border-slate-700 bg-slate-950"
                />
              </th>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400"
                >
                  {column.label}
                </th>
              ))}
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                Channel
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-950/50">
            {filtered.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <tr
                  key={item.id}
                  className={`transition hover:bg-slate-900/80 ${
                    isSelected ? "bg-slate-900/70" : ""
                  }`}
                >
                  <td className="px-4 py-4 text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelection(item.id)}
                      className="h-4 w-4 rounded border-slate-700 bg-slate-950"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-sky-200 hover:underline"
                    >
                      {item.title}
                    </a>
                    <p className="mt-2 text-xs text-slate-400">{item.summary}</p>
                  </td>
                  <td className="px-4 py-4 text-xs text-sky-200">{item.category}</td>
                  <td className="px-4 py-4 text-xs text-emerald-200">{item.sopCategory}</td>
                  <td className="px-4 py-4 text-xs text-slate-300">
                    <div className="flex flex-col gap-1">
                      <span>Authentic {item.scores.authentic}</span>
                      <span>Impact {item.scores.marketImpact}</span>
                      <span>Relevance {item.scores.relevance}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-400">
                    {new Date(item.publishedAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-300">{item.channel}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
