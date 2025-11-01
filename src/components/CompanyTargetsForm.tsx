"use client";

import { FormEvent, useState } from "react";
import { CompanyTarget } from "@/lib/types";

type CompanyTargetsFormProps = {
  value: CompanyTarget[];
  onChange: (targets: CompanyTarget[]) => void;
};

export function CompanyTargetsForm({ value, onChange }: CompanyTargetsFormProps) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  function addTarget(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !url.trim()) return;

    const target: CompanyTarget = {
      name: name.trim(),
      url: url.trim(),
    };

    if (value.some((existing) => existing.url === target.url)) {
      setName("");
      setUrl("");
      return;
    }

    onChange([...value, target]);
    setName("");
    setUrl("");
  }

  function removeTarget(targetUrl: string) {
    onChange(value.filter((target) => target.url !== targetUrl));
  }

  return (
    <div className="space-y-3 text-sm text-slate-200">
      <form onSubmit={addTarget} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
              Company / asset name
            </label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Amgen"
              className="mt-1 w-full rounded-md border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
              Target URL
            </label>
            <input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com/newsroom"
              className="mt-1 w-full rounded-md border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center rounded-md bg-emerald-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            Add target
          </button>
        </div>
      </form>

      {value.length > 0 ? (
        <ul className="space-y-2">
          {value.map((target) => (
            <li
              key={target.url}
              className="flex items-center justify-between rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2"
            >
              <div>
                <p className="font-medium text-slate-100">{target.name}</p>
                <a
                  href={target.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-sky-300 hover:underline"
                >
                  {target.url}
                </a>
              </div>
              <button
                type="button"
                onClick={() => removeTarget(target.url)}
                className="rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-slate-400">
          Add company or asset specific sources to monitor press releases, regulatory pages,
          and investor updates.
        </p>
      )}
    </div>
  );
}
