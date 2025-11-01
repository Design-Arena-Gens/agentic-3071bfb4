import { NewsScore } from "@/lib/types";
import { extractDomain } from "@/lib/utils";

const credibilityWeights: Record<string, number> = {
  "fda.gov": 95,
  "ema.europa.eu": 90,
  "who.int": 88,
  "nih.gov": 85,
  "clinicaltrials.gov": 82,
  "businesswire.com": 70,
  "prnewswire.com": 65,
  "bloomberg.com": 80,
  "reuters.com": 90,
  "wsj.com": 88,
  "nature.com": 86,
  "thelancet.com": 85,
};

const marketImpactKeywords: Record<string, number> = {
  approval: 40,
  launch: 35,
  partnership: 25,
  acquisition: 25,
  pricing: 20,
  reimbursement: 22,
  patent: 18,
  exclusivity: 18,
  trial: 15,
  phase: 12,
  biosimilar: 10,
  sales: 20,
  forecast: 18,
  regulatory: 15,
  withdrawal: 35,
  shortage: 32,
};

const authenticitySignals: Record<string, number> = {
  official: 20,
  authority: 18,
  press: 12,
  statement: 10,
  published: 8,
  peer: 15,
  review: 15,
  audit: 18,
  guidance: 15,
  announcement: 10,
};

export function computeAuthenticScore(rawText: string, url: string): number {
  const base = credibilityWeights[extractDomain(url)] ?? 55;
  const lowered = rawText.toLowerCase();
  const additive = Object.entries(authenticitySignals).reduce(
    (acc, [token, weight]) => (lowered.includes(token) ? acc + weight : acc),
    0,
  );
  return Math.min(100, Math.round(base + additive * 0.5));
}

export function computeMarketImpactScore(rawText: string): number {
  const lowered = rawText.toLowerCase();
  const score = Object.entries(marketImpactKeywords).reduce(
    (acc, [token, weight]) => (lowered.includes(token) ? acc + weight : acc),
    0,
  );
  return Math.min(100, Math.round(30 + score * 0.6));
}

export function computeRelevanceScore(
  rawText: string,
  matchedKeywords: string[],
): number {
  const lowered = rawText.toLowerCase();
  const keywordScore = matchedKeywords.length * 12;
  const densityScore = matchedKeywords.reduce(
    (acc, keyword) =>
      acc + (lowered.split(keyword.toLowerCase()).length - 1) * 5,
    0,
  );
  return Math.min(100, Math.round(25 + keywordScore + densityScore));
}

export function normalizeScores(scores: NewsScore): NewsScore {
  return {
    authentic: Math.min(100, Math.max(0, Math.round(scores.authentic))),
    marketImpact: Math.min(100, Math.max(0, Math.round(scores.marketImpact))),
    relevance: Math.min(100, Math.max(0, Math.round(scores.relevance))),
  };
}
