"use client";

import { ChangeEvent, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { KeywordSet, SopCategory } from "@/lib/types";

type KeywordUploaderProps = {
  onKeywordSetsChange: (sets: KeywordSet[]) => void;
  onManualKeywordsChange: (keywords: string[]) => void;
};

const DEFAULT_SOP: SopCategory = "Market Intelligence";

export function KeywordUploader({
  onKeywordSetsChange,
  onManualKeywordsChange,
}: KeywordUploaderProps) {
  const [keywordSets, setKeywordSets] = useState<KeywordSet[]>([]);
  const [manualKeywords, setManualKeywords] = useState<string[]>([]);
  const [manualInput, setManualInput] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const totalKeywords = useMemo(
    () => keywordSets.reduce((acc, set) => acc + set.keywords.length, 0),
    [keywordSets],
  );

  function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows: Record<string, string>[] = XLSX.utils.sheet_to_json(sheet, {
          defval: "",
        });

        const parsed = rows
          .map((row) => {
            const label = String(row.Label ?? row["Keyword Group"] ?? row.Category ?? "").trim();
            const sopCategory = (row["SOP Category"] || row["SOP"] || "")
              .toString()
              .trim();
            const keywordsRaw =
              row.Keywords || row.Keyword || row["Keyword List"] || row["Terms"] || "";

            const keywords = String(keywordsRaw)
              .split(/[,;\n]/)
              .map((token) => token.trim())
              .filter(Boolean);

            if (!label || keywords.length === 0) return null;

            return {
              label,
              sopCategory: (sopCategory as SopCategory) || DEFAULT_SOP,
              keywords,
            } satisfies KeywordSet;
          })
          .filter(Boolean) as KeywordSet[];

        setKeywordSets(parsed);
        onKeywordSetsChange(parsed);
        setUploadError(null);
      } catch (err) {
        console.error(err);
        setUploadError("Unable to read XLSX file. Ensure it follows the expected structure.");
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function addManualKeywords() {
    const tokens = manualInput
      .split(/[\n,;]+/)
      .map((token) => token.trim())
      .filter(Boolean);

    if (tokens.length === 0) return;

    const merged = Array.from(new Set([...manualKeywords, ...tokens]));
    setManualKeywords(merged);
    onManualKeywordsChange(merged);
    setManualInput("");
  }

  function removeManualKeyword(keyword: string) {
    const updated = manualKeywords.filter((item) => item !== keyword);
    setManualKeywords(updated);
    onManualKeywordsChange(updated);
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300">
          Upload SOP-aligned keyword workbook
        </label>
        <input
          type="file"
          accept=".xlsx"
          onChange={handleFileUpload}
          className="mt-2 block w-full cursor-pointer rounded-md border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
        />
        {uploadError && <p className="mt-2 text-sm text-rose-400">{uploadError}</p>}
      </div>

      {keywordSets.length > 0 && (
        <div className="rounded-lg border border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-200">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Parsed keyword sets</span>
            <span className="text-xs text-slate-400">
              {keywordSets.length} categories • {totalKeywords} keywords
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {keywordSets.map((set) => (
              <li
                key={set.label}
                className="rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-100">{set.label}</span>
                  <span className="text-xs uppercase text-sky-300">{set.sopCategory}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                  {set.keywords.join(", ")}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-lg border border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-200">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Manual keywords</span>
          <span className="text-xs text-slate-400">{manualKeywords.length} active</span>
        </div>
        <div className="mt-3 space-y-3">
          <textarea
            value={manualInput}
            onChange={(event) => setManualInput(event.target.value)}
            placeholder="Enter additional biosimilar topics, separated by commas or new lines"
            className="h-24 w-full rounded-md border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
          <button
            type="button"
            onClick={addManualKeywords}
            className="w-full rounded-md bg-sky-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-300 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            Add keywords
          </button>
        </div>

        {manualKeywords.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {manualKeywords.map((keyword) => (
              <button
                key={keyword}
                type="button"
                onClick={() => removeManualKeyword(keyword)}
                className="group flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1 text-xs text-slate-200 hover:border-rose-400 hover:text-rose-300"
              >
                <span>{keyword}</span>
                <span className="text-slate-500 group-hover:text-rose-300">×</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
