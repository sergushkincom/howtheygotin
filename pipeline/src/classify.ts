import type { HnStory } from "./types.ts";

const POSITIVE = [
  /\bbreach(?:ed|es)?\b/i,
  /\bhack(?:ed|ers?)?\b/i,
  /\bransomware\b/i,
  /\bpost[- ]?mortem\b/i,
  /\bsecurity incident\b/i,
  /\bcyber(?:attack| incident)\b/i,
  /\bunauthorized access\b/i,
  /\bdata leak\b/i,
  /\bcompromis(?:e|ed|es)\b/i,
  /\bstolen credentials?\b/i,
  /\bexfiltrat/i,
  /\bincident report\b/i,
  /\broot cause\b/i,
];

const NEGATIVE = [
  /\bmemory leak\b/i,
  /\bshow hn\b/i,
  /\bask hn\b/i,
  /\bwho is hiring\b/i,
  /\bstartup idea\b/i,
];

export function looksLikeIncident(story: Pick<HnStory, "title" | "url">): boolean {
  const hay = `${story.title} ${story.url ?? ""}`;
  if (NEGATIVE.some((re) => re.test(hay)) && !POSITIVE.some((re) => re.test(story.title))) {
    return false;
  }
  return POSITIVE.some((re) => re.test(hay));
}

export function guessOrganization(title: string): string {
  const cleaned = title.replace(/^(the|a|an)\s+/i, "").trim();
  const cut = cleaned.split(/\s+(?:says|said|confirms|discloses|reports|breach|hack|incident|was|were|:|-|–|—)/i)[0];
  const words = (cut || cleaned).split(/\s+/).slice(0, 4);
  return words.join(" ").replace(/[^\w.&' -]/g, "").trim() || "Unknown";
}

function tokens(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !["this", "that", "with", "from", "have", "been", "were", "their"].includes(w)),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter += 1;
  return inter / (a.size + b.size - inter);
}

function hostKey(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

export function dedupeStories(stories: HnStory[]): HnStory[][] {
  const clusters: HnStory[][] = [];
  for (const story of stories) {
    const storyTokens = tokens(story.title);
    const storyHost = hostKey(story.url);
    const org = guessOrganization(story.title).toLowerCase();
    let placed = false;
    for (const cluster of clusters) {
      const sameHost = storyHost && cluster.some((s) => hostKey(s.url) === storyHost);
      const similarTitle = cluster.some((s) => jaccard(tokens(s.title), storyTokens) >= 0.45);
      const sameOrg = cluster.some((s) => guessOrganization(s.title).toLowerCase() === org && org !== "unknown");
      if (sameHost || similarTitle || (sameOrg && similarTitle)) {
        cluster.push(story);
        placed = true;
        break;
      }
    }
    if (!placed) clusters.push([story]);
  }
  return clusters;
}
