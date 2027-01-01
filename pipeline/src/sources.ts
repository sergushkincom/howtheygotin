import { hostOf, isBlockedUrl, shouldSkipFetch } from "./blocklist.ts";
import type { RankedSource, SourceKind } from "./types.ts";

const REGULATOR_HOSTS = [
  "sec.gov",
  "www.sec.gov",
  "ico.org.uk",
  "oag.ca.gov",
  "hhs.gov",
  "ocrportal.hhs.gov",
  "edpb.europa.eu",
  "cnil.fr",
  "ico.org.uk",
  "ftc.gov",
  "www.ftc.gov",
  "cisa.gov",
  "www.cisa.gov",
];

const RESEARCHER_HOSTS = [
  "googleprojectzero.blogspot.com",
  "googleprojectzero.googleblog.com",
  "mandiant.com",
  "www.mandiant.com",
  "crowdstrike.com",
  "www.crowdstrike.com",
  "unit42.paloaltonetworks.com",
  "blog.talosintelligence.com",
  "securelist.com",
  "krebsonsecurity.com",
  "www.krebsonsecurity.com",
  "troyhunt.com",
  "www.troyhunt.com",
  "cloud.google.com",
  "msrc.microsoft.com",
  "github.blog",
  "blog.cloudflare.com",
];

const NEWS_HOSTS = [
  "reuters.com",
  "www.reuters.com",
  "bloomberg.com",
  "www.bloomberg.com",
  "techcrunch.com",
  "www.techcrunch.com",
  "arstechnica.com",
  "www.wired.com",
  "wired.com",
  "bleepingcomputer.com",
  "www.bleepingcomputer.com",
  "therecord.media",
  "krebsonsecurity.com",
  "cyberscoop.com",
  "darkreading.com",
  "zdnet.com",
  "www.zdnet.com",
  "bbc.com",
  "www.bbc.com",
  "nytimes.com",
  "www.nytimes.com",
];

function hostMatches(host: string, list: string[]): boolean {
  return list.some((item) => host === item || host.endsWith(`.${item.replace(/^www\./, "")}`));
}

export function classifySource(url: string, companyHosts: string[]): SourceKind {
  const host = hostOf(url);
  if (!host) return "other";
  if (companyHosts.some((c) => host === c || host.endsWith(`.${c}`))) return "company";
  if (hostMatches(host, REGULATOR_HOSTS) || host.endsWith(".gov")) return "regulator";
  if (hostMatches(host, RESEARCHER_HOSTS)) return "researcher";
  if (hostMatches(host, NEWS_HOSTS)) return "news";
  return "other";
}

export function rankForKind(kind: SourceKind): number {
  switch (kind) {
    case "company":
      return 1;
    case "regulator":
      return 2;
    case "researcher":
      return 3;
    case "news":
      return 8;
    default:
      return 6;
  }
}

export function extractLinks(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>"'\\)]+/gi) ?? [];
  return [...new Set(matches.map((u) => u.replace(/[.,;:]+$/, "")))];
}

export function companyHostsFromStories(urls: Array<string | null>, organizationGuess: string): string[] {
  const hosts = new Set<string>();
  const slug = organizationGuess.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const url of urls) {
    if (!url) continue;
    const host = hostOf(url);
    if (!host) continue;
    const bare = host.replace(/^www\./, "");
    if (slug && bare.replace(/[^a-z0-9]/g, "").includes(slug.slice(0, Math.min(slug.length, 8)))) {
      hosts.add(bare);
    }
  }
  return [...hosts];
}

export function rankSources(
  storyUrls: Array<string | null>,
  commentTexts: string[],
  organizationGuess: string,
): RankedSource[] {
  const commentUrls = commentTexts.flatMap((text) => extractLinks(text));
  const companyHosts = companyHostsFromStories([...storyUrls, ...commentUrls], organizationGuess);
  const found = new Map<string, RankedSource>();

  const consider = (url: string, foundIn: "story" | "comment") => {
    if (isBlockedUrl(url) || shouldSkipFetch(url)) return;
    let normalized: string;
    try {
      const parsed = new URL(url);
      parsed.hash = "";
      normalized = parsed.toString();
    } catch {
      return;
    }
    const host = hostOf(normalized);
    if (!host) return;
    const kind = classifySource(normalized, companyHosts);
    const rank = rankForKind(kind) + (foundIn === "comment" ? 0.1 : 0);
    const existing = found.get(normalized);
    if (!existing || rank < existing.rank) {
      found.set(normalized, { url: normalized, host, kind, rank, foundIn });
    }
  };

  for (const url of storyUrls) {
    if (url) consider(url, "story");
  }
  for (const text of commentTexts) {
    for (const url of extractLinks(text)) consider(url, "comment");
  }

  return [...found.values()].sort((a, b) => a.rank - b.rank || a.url.localeCompare(b.url));
}

export function primarySources(sources: RankedSource[]): RankedSource[] {
  return sources.filter((s) => s.kind === "company" || s.kind === "regulator" || s.kind === "researcher");
}
