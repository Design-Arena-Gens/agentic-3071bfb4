import { NextResponse } from "next/server";
import Parser from "rss-parser";
import * as cheerio from "cheerio";
import { z } from "zod";
import { expandKeywords } from "@/lib/keyword-expansion";
import {
  computeAuthenticScore,
  computeMarketImpactScore,
  computeRelevanceScore,
  normalizeScores,
} from "@/lib/scoring";
import {
  collectCategoryTags,
  inferNewsCategory,
  inferSopCategory,
} from "@/lib/categorization";
import {
  dedupeBy,
  extractDomain,
  formatDateToIso,
  hashString,
  isWithinDays,
  sanitizeText,
} from "@/lib/utils";
import {
  CompanyTarget,
  KeywordSet,
  NewsItem,
  NewsResponse,
  QueryRequestPayload,
  SopCategory,
} from "@/lib/types";

const RequestSchema = z.object({
  keywordSets: z
    .array(
      z.object({
        label: z.string(),
        sopCategory: z.string(),
        keywords: z.array(z.string()),
      }),
    )
    .default([]),
  manualKeywords: z.array(z.string()).default([]),
  companyTargets: z
    .array(
      z.object({
        name: z.string(),
        url: z.string().url(),
      }),
    )
    .default([]),
  useAiExpansion: z.boolean().default(true),
  timeWindowDays: z.number().int().min(1).max(365).default(30),
  maxItems: z.number().int().min(10).max(250).default(120),
});

const parser = new Parser({
  headers: {
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  },
});

const googleNewsBase = "https://news.google.com/rss/search";

type AggregatedKeywordSet = {
  source: "xlsx" | "manual" | "ai";
  label: string;
  keywords: string[];
};

const EXCERPT_LENGTH = 320;

export async function POST(request: Request) {
  try {
    const json = (await request.json()) as QueryRequestPayload;
    const {
      keywordSets,
      manualKeywords,
      companyTargets,
      useAiExpansion,
      timeWindowDays,
      maxItems,
    } = RequestSchema.parse(json);

    const sanitizedKeywordSets: KeywordSet[] = keywordSets.map((set) => ({
      ...set,
      sopCategory: (set.sopCategory as SopCategory) ?? "Other",
    }));

    const aggregatedKeywords = buildKeywordUniverse(
      sanitizedKeywordSets,
      manualKeywords,
      useAiExpansion,
    );
    const flatKeywords = aggregatedKeywords.flatMap((set) => set.keywords);

    const [webSearch, companyResults] = await Promise.all([
      collectWebNews(flatKeywords, sanitizedKeywordSets, timeWindowDays),
      collectCompanyNews(companyTargets, flatKeywords, timeWindowDays),
    ]);

    const combined = dedupeBy(
      [...webSearch, ...companyResults],
      (item) => item.link,
    );

    const filtered = combined
      .filter((item) => isWithinDays(item.publishedAt, timeWindowDays))
      .sort(
        (a, b) =>
          b.scores.marketImpact +
          b.scores.authentic -
          (a.scores.marketImpact + a.scores.authentic),
      );

    const response: NewsResponse = {
      items: filtered.slice(0, maxItems),
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[query-news]", error);
    return NextResponse.json(
      { error: "Unable to complete news aggregation." },
      { status: 500 },
    );
  }
}

function buildKeywordUniverse(
  keywordSets: KeywordSet[],
  manualKeywords: string[],
  useAiExpansion: boolean,
): AggregatedKeywordSet[] {
  const base: AggregatedKeywordSet[] = [];

  if (keywordSets.length > 0) {
    for (const set of keywordSets) {
      base.push({
        source: "xlsx",
        label: set.label,
        keywords: set.keywords,
      });
    }
  }

  if (manualKeywords.length > 0) {
    base.push({
      source: "manual",
      label: "Manual Keywords",
      keywords: manualKeywords,
    });
  }

  if (useAiExpansion) {
    const expanded = expandKeywords(base.flatMap((set) => set.keywords));
    base.push({
      source: "ai",
      label: "AI Expansion",
      keywords: expanded,
    });
  }

  return base;
}

async function collectWebNews(
  keywords: string[],
  keywordSets: KeywordSet[],
  timeWindowDays: number,
): Promise<NewsItem[]> {
  const limitPerKeyword = Math.max(3, Math.round(120 / Math.max(keywords.length, 1)));
  const results: NewsItem[] = [];

  await Promise.all(
    keywords.map(async (keyword) => {
      try {
        const url = `${googleNewsBase}?q=${encodeURIComponent(keyword)}&hl=en-US&gl=US&ceid=US:en`;
        const feed = await parser.parseURL(url);
        const matchedSet = findSopMatch(keywordSets, keyword);

        for (const item of feed.items.slice(0, limitPerKeyword)) {
          const title = sanitizeText(item.title);
          const summary = sanitizeText(item.contentSnippet ?? item.content);
          const content = `${title} ${summary}`.trim();
          const publishedAt = item.isoDate ?? item.pubDate ?? new Date().toISOString();
          if (!isWithinDays(publishedAt, timeWindowDays)) continue;

          const matchedKeywords = collectMatches(content, keywords);
          const category = inferNewsCategory(content);
          const sopCategory = matchedSet ?? inferSopCategory(content);
          const scores = normalizeScores({
            authentic: computeAuthenticScore(content, item.link ?? ""),
            marketImpact: computeMarketImpactScore(content),
            relevance: computeRelevanceScore(content, matchedKeywords),
          });

          results.push({
            id: hashString(`${item.link}-${keyword}`),
            title,
            summary: truncate(summary),
            link: item.link ?? "",
            publishedAt: formatDateToIso(publishedAt),
            source: extractDomain(item.link ?? "Unknown"),
            category,
            sopCategory,
            tags: Array.from(new Set([...matchedKeywords, ...collectCategoryTags(category)])),
            channel: "web-search",
            scores,
          });
        }
      } catch (error) {
        console.warn(`Failed to collect news for keyword: ${keyword}`, error);
      }
    }),
  );

  return results;
}

async function collectCompanyNews(
  companyTargets: CompanyTarget[],
  keywords: string[],
  timeWindowDays: number,
): Promise<NewsItem[]> {
  const results: NewsItem[] = [];

  await Promise.all(
    companyTargets.map(async (company) => {
      try {
        const response = await fetch(company.url, {
          headers: {
            "user-agent":
              "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          },
          next: { revalidate: 3600 },
        });

        if (!response.ok) throw new Error(`Fetch failed with status ${response.status}`);
        const html = await response.text();
        const $ = cheerio.load(html);
        const title = sanitizeText($("meta[property='og:title']").attr("content") ?? $("title").first().text() ?? company.name);
        const description = sanitizeText(
          $("meta[property='og:description']").attr("content") ??
            $("meta[name='description']").attr("content") ??
            $("p").slice(0, 3).text(),
        );
        const published =
          $("meta[property='article:published_time']").attr("content") ??
          $("meta[name='date']").attr("content") ??
          new Date().toISOString();

        if (!isWithinDays(published, timeWindowDays)) return;

        const content = `${title} ${description}`.trim();
        const matchedKeywords = collectMatches(content, keywords);
        const category = inferNewsCategory(content);
        const sopCategory = inferSopCategory(content);
        const scores = normalizeScores({
          authentic: computeAuthenticScore(content, company.url),
          marketImpact: computeMarketImpactScore(content),
          relevance: computeRelevanceScore(content, matchedKeywords),
        });

        results.push({
          id: hashString(`${company.url}-${published}`),
          title,
          summary: truncate(description),
          link: company.url,
          publishedAt: formatDateToIso(published),
          source: extractDomain(company.url),
          category,
          sopCategory,
          tags: Array.from(new Set([...matchedKeywords, company.name])),
          company: company.name,
          channel: "company",
          scores,
        });
      } catch (error) {
        console.warn(`Failed to fetch company target: ${company.url}`, error);
      }
    }),
  );

  return results;
}

function findSopMatch(keywordSets: KeywordSet[], keyword: string) {
  const lowered = keyword.toLowerCase();
  for (const set of keywordSets) {
    if (set.keywords.some((k) => lowered.includes(k.toLowerCase()))) {
      return set.sopCategory;
    }
  }
  return undefined;
}

function collectMatches(text: string, keywords: string[]): string[] {
  const lowered = text.toLowerCase();
  const matches = new Set<string>();
  for (const keyword of keywords) {
    if (keyword.length < 2) continue;
    if (lowered.includes(keyword.toLowerCase())) {
      matches.add(keyword);
    }
  }
  return Array.from(matches);
}

function truncate(text: string, limit = EXCERPT_LENGTH): string {
  if (!text) return "";
  if (text.length <= limit) return text;
  return `${text.slice(0, limit - 3)}...`;
}
