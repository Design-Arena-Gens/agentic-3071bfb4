export type SopCategory =
  | "Regulatory Compliance"
  | "Clinical Oversight"
  | "Manufacturing & Quality"
  | "Market Intelligence"
  | "Stakeholder Communications"
  | "Risk & Safety Management"
  | "Other";

export type NewsCategory =
  | "Regulatory"
  | "Clinical"
  | "Commercial"
  | "Legal"
  | "Manufacturing"
  | "Research"
  | "Corporate"
  | "Other";

export type KeywordSet = {
  label: string;
  sopCategory: SopCategory;
  keywords: string[];
};

export type CompanyTarget = {
  name: string;
  url: string;
};

export type NewsChannel = "web-search" | "ai-search" | "company";

export type NewsScore = {
  authentic: number;
  marketImpact: number;
  relevance: number;
};

export type NewsItem = {
  id: string;
  title: string;
  link: string;
  publishedAt: string;
  source: string;
  summary: string;
  category: NewsCategory;
  sopCategory: SopCategory;
  tags: string[];
  company?: string;
  channel: NewsChannel;
  scores: NewsScore;
};

export type QueryParameters = {
  keywordSets: KeywordSet[];
  manualKeywords: string[];
  companyTargets: CompanyTarget[];
  useAiExpansion: boolean;
  timeWindowDays: number;
  maxItems: number;
  minAuthentic: number;
  minMarketImpact: number;
  categories: NewsCategory[];
  sopCategories: SopCategory[];
};

export type QueryRequestPayload = {
  keywordSets: KeywordSet[];
  manualKeywords: string[];
  companyTargets: CompanyTarget[];
  useAiExpansion: boolean;
  timeWindowDays: number;
  maxItems: number;
};

export type NewsResponse = {
  items: NewsItem[];
  generatedAt: string;
};
