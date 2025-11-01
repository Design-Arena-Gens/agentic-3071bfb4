"use client";

import { useMemo, useState } from "react";
import { NewsItem } from "@/lib/types";

const AVAILABLE_COLUMNS: { key: keyof NewsItem | "authenticScore" | "marketImpact" | "relevanceScore"; label: string }[] = [
  { key: "title", label: "Headline" },
  { key: "summary", label: "Summary" },
  { key: "link", label: "URL" },
  { key: "category", label: "Category" },
  { key: "sopCategory", label: "SOP" },
  { key: "authenticScore", label: "Authentic Score" },
  { key: "marketImpact", label: "Market Impact" },
  { key: "relevanceScore", label: "Relevance Score" },
  { key: "publishedAt", label: "Published" },
  { key: "source", label: "Source" },
  { key: "tags", label: "Tags" },
  { key: "channel", label: "Channel" },
];

type NewsletterConfiguratorProps = {
  selectedItems: NewsItem[];
};

export function NewsletterConfigurator({ selectedItems }: NewsletterConfiguratorProps) {
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "title",
    "summary",
    "link",
    "category",
    "sopCategory",
    "authenticScore",
    "marketImpact",
    "relevanceScore",
    "publishedAt",
  ]);

  const canExport = selectedItems.length > 0 && selectedColumns.length > 0;

  function toggleColumn(column: string) {
    if (selectedColumns.includes(column)) {
      setSelectedColumns(selectedColumns.filter((item) => item !== column));
    } else {
      setSelectedColumns([...selectedColumns, column]);
    }
  }

  const previewRows = useMemo(() => {
    return selectedItems.slice(0, 8).map((item) => mapRow(item, selectedColumns));
  }, [selectedItems, selectedColumns]);

  function downloadCsv() {
    if (!canExport) return;

    const header = selectedColumns.map((column) => getColumnLabel(column)).join(",");
    const lines = selectedItems.map((item) =>
      selectedColumns
        .map((column) => escapeCsv(mapRow(item, [column])[0]))
        .join(","),
    );
    const csvContent = [header, ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `biosimilar-newsletter-${new Date().toISOString()}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function copyToClipboard() {
    if (!canExport) return;
    const table = selectedItems
      .map((item) =>
        selectedColumns
          .map((column) => mapRow(item, [column])[0])
          .join("\t"),
      )
      .join("\n");
    await navigator.clipboard.writeText(table);
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-700 bg-slate-900/60 p-5 text-sm text-slate-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-slate-100">Newsletter builder</p>
          <p className="text-xs text-slate-400">
            Select the fields to include when exporting curated biosimilar insights.
          </p>
        </div>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
          {selectedItems.length} selected
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {AVAILABLE_COLUMNS.map((column) => (
          <button
            key={column.key}
            type="button"
            onClick={() => toggleColumn(column.key)}
            className={`rounded-md border px-3 py-2 text-left text-xs transition ${
              selectedColumns.includes(column.key)
                ? "border-amber-400 bg-amber-500/20 text-amber-100"
                : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600"
            }`}
          >
            {column.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
        {selectedItems.length === 0 ? (
          <p className="text-xs text-slate-400">
            Select news items from the results table to preview your distribution-ready layout.
          </p>
        ) : (
          <div className="space-y-2">
            {previewRows.map((row, index) => (
              <div key={index} className="rounded-md bg-slate-900/70 px-3 py-2">
                {row.map((cell, cellIndex) => (
                  <p key={cellIndex} className="text-xs text-slate-300">
                    <span className="font-semibold text-slate-200">
                      {getColumnLabel(selectedColumns[cellIndex])}:
                    </span>{" "}
                    {cell}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:justify-end">
        <button
          type="button"
          onClick={copyToClipboard}
          disabled={!canExport}
          className="rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Copy table
        </button>
        <button
          type="button"
          onClick={downloadCsv}
          disabled={!canExport}
          className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-500/50"
        >
          Download CSV
        </button>
      </div>
    </div>
  );
}

function mapRow(item: NewsItem, columns: string[]): string[] {
  return columns.map((column) => {
    switch (column) {
      case "title":
        return item.title;
      case "summary":
        return item.summary;
      case "link":
        return item.link;
      case "category":
        return item.category;
      case "sopCategory":
        return item.sopCategory;
      case "authenticScore":
        return String(item.scores.authentic);
      case "marketImpact":
        return String(item.scores.marketImpact);
      case "relevanceScore":
        return String(item.scores.relevance);
      case "publishedAt":
        return new Date(item.publishedAt).toLocaleString();
      case "source":
        return item.source;
      case "tags":
        return item.tags.join(" | ");
      case "channel":
        return item.channel;
      default:
        return "";
    }
  });
}

function getColumnLabel(column: string) {
  return (
    AVAILABLE_COLUMNS.find((available) => available.key === column)?.label ?? column
  );
}

function escapeCsv(value: string) {
  if (value.includes(",") || value.includes("\n") || value.includes("\"")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
