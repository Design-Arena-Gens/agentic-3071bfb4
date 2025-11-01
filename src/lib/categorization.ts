import { NewsCategory, SopCategory } from "@/lib/types";

const categoryKeywordMap: Record<NewsCategory, string[]> = {
  Regulatory: [
    "fda",
    "ema",
    "approval",
    "regulation",
    "guidance",
    "submission",
    "biosimilar application",
    "exclusivity",
  ],
  Clinical: [
    "trial",
    "phase",
    "study",
    "efficacy",
    "safety",
    "endpoint",
    "enrollment",
    "clinical",
  ],
  Commercial: [
    "launch",
    "pricing",
    "market",
    "sales",
    "commercial",
    "reimbursement",
    "forecast",
  ],
  Legal: ["litigation", "patent", "settlement", "lawsuit", "ip"],
  Manufacturing: ["supply", "manufacturing", "production", "facility", "cdmo"],
  Research: ["publication", "research", "scientific", "mechanism", "preclinical"],
  Corporate: ["partnership", "acquisition", "merger", "collaboration", "strategy"],
  Other: [],
};

const sopKeywordMap: Record<SopCategory, string[]> = {
  "Regulatory Compliance": [
    "submission",
    "regulation",
    "guideline",
    "inspection",
    "compliance",
    "approval",
  ],
  "Clinical Oversight": ["trial", "study", "patient", "endpoint", "clinical"],
  "Manufacturing & Quality": [
    "manufacturing",
    "quality",
    "sterility",
    "batch",
    "facility",
    "process",
  ],
  "Market Intelligence": ["market", "forecast", "pricing", "competitive", "landscape"],
  "Stakeholder Communications": ["investor", "communication", "stakeholder", "press"],
  "Risk & Safety Management": ["adverse", "risk", "safety", "pharmacovigilance"],
  Other: [],
};

const defaultCategory = "Other" satisfies NewsCategory;
const defaultSopCategory = "Other" satisfies SopCategory;

export function inferNewsCategory(text: string): NewsCategory {
  const lowered = text.toLowerCase();
  let best: { category: NewsCategory; score: number } = {
    category: defaultCategory,
    score: 0,
  };

  for (const [category, tokens] of Object.entries(categoryKeywordMap) as [
    NewsCategory,
    string[]
  ][]) {
    const score = tokens.reduce(
      (acc, token) => (lowered.includes(token) ? acc + 1 : acc),
      0
    );
    if (score > best.score) {
      best = { category, score };
    }
  }

  return best.score === 0 ? defaultCategory : best.category;
}

export function inferSopCategory(text: string): SopCategory {
  const lowered = text.toLowerCase();
  let best: { category: SopCategory; score: number } = {
    category: defaultSopCategory,
    score: 0,
  };

  for (const [category, tokens] of Object.entries(sopKeywordMap) as [
    SopCategory,
    string[]
  ][]) {
    const score = tokens.reduce(
      (acc, token) => (lowered.includes(token) ? acc + 1 : acc),
      0
    );
    if (score > best.score) {
      best = { category, score };
    }
  }

  return best.score === 0 ? defaultSopCategory : best.category;
}

export function collectCategoryTags(category: NewsCategory): string[] {
  switch (category) {
    case "Regulatory":
      return ["Regulatory", "Government", "Compliance"];
    case "Clinical":
      return ["Clinical", "Trials", "Evidence"];
    case "Commercial":
      return ["Commercial", "Market", "Launch"];
    case "Legal":
      return ["Legal", "IP", "Litigation"];
    case "Manufacturing":
      return ["Manufacturing", "Operations", "Supply"];
    case "Research":
      return ["Research", "Science", "Innovation"];
    case "Corporate":
      return ["Corporate", "Strategy", "Partnerships"];
    default:
      return ["General"];
  }
}
