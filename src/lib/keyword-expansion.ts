const aiExpansionMap: Record<string, string[]> = {
  biosimilar: ["follow-on biologic", "biologic equivalent", "bioequivalent"],
  approval: ["authorization", "regulatory clearance", "marketing approval"],
  launch: ["commercial roll-out", "market entry", "product debut"],
  trial: ["clinical study", "phase study", "patient evaluation"],
  manufacturing: ["production", "supply chain", "processing"],
  pricing: ["cost strategy", "reimbursement", "market access"],
  safety: ["pharmacovigilance", "risk profile", "adverse events"],
  patent: ["intellectual property", "exclusivity", "litigation"],
};

export function expandKeywords(keywords: string[]): string[] {
  const expanded = new Set<string>();

  for (const keyword of keywords) {
    expanded.add(keyword);
    const tokens = keyword
      .toLowerCase()
      .split(/[^a-z0-9&]+/)
      .filter(Boolean);

    for (const token of tokens) {
      const matches = aiExpansionMap[token];
      if (matches) {
        for (const synonym of matches) {
          expanded.add(`${synonym} biosimilar`);
          expanded.add(synonym);
        }
      }
    }

    if (!keyword.toLowerCase().includes("biosimilar")) {
      expanded.add(`${keyword} biosimilar`);
    }
  }

  return Array.from(expanded);
}
