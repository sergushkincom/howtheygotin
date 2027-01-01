import type { HnStory } from "./types.ts";

const ALGOLIA = "https://hn.algolia.com/api/v1";
const FIREBASE = "https://hacker-news.firebaseio.com/v0";
const UA = "HowTheyGotIn/0.1 (+https://github.com/sergushkincom/howtheygotin)";

const KEYWORDS = [
  "breach",
  "ransomware",
  "postmortem",
  "post-mortem",
  "security incident",
  "data leak",
  "unauthorized access",
  "hacked",
];

interface AlgoliaHit {
  objectID: string;
  title?: string;
  url?: string;
  created_at: string;
  points?: number;
  num_comments?: number;
}

interface AlgoliaItem {
  id: number;
  text?: string | null;
  children?: AlgoliaItem[];
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`GET ${url} failed: ${res.status}`);
  return (await res.json()) as T;
}

function toStory(hit: AlgoliaHit): HnStory {
  const id = Number(hit.objectID);
  return {
    id,
    title: hit.title ?? "",
    url: hit.url ?? null,
    createdAt: hit.created_at,
    points: hit.points ?? 0,
    commentCount: hit.num_comments ?? 0,
    hnUrl: `https://news.ycombinator.com/item?id=${id}`,
  };
}

export async function searchRecentStories(now = new Date(), lookbackHours = 48): Promise<HnStory[]> {
  const since = Math.floor(now.getTime() / 1000) - lookbackHours * 3600;
  const seen = new Map<number, HnStory>();

  try {
    for (const keyword of KEYWORDS) {
      const params = new URLSearchParams({
        query: keyword,
        tags: "story",
        numericFilters: `created_at_i>${since}`,
        hitsPerPage: "50",
      });
      const data = await getJson<{ hits: AlgoliaHit[] }>(`${ALGOLIA}/search_by_date?${params}`);
      for (const hit of data.hits) {
        const story = toStory(hit);
        if (story.title) seen.set(story.id, story);
      }
    }
    return [...seen.values()];
  } catch (err) {
    console.warn("Algolia search failed, falling back to HN Firebase:", err);
    return searchFirebase(since);
  }
}

async function searchFirebase(since: number): Promise<HnStory[]> {
  const ids = await getJson<number[]>(`${FIREBASE}/newstories.json`);
  const stories: HnStory[] = [];
  for (const id of ids.slice(0, 200)) {
    const item = await getJson<{
      id: number;
      title?: string;
      url?: string;
      time?: number;
      score?: number;
      descendants?: number;
      type?: string;
    }>(`${FIREBASE}/item/${id}.json`);
    if (!item || item.type !== "story" || !item.title || !item.time) continue;
    if (item.time < since) continue;
    stories.push({
      id: item.id,
      title: item.title,
      url: item.url ?? null,
      createdAt: new Date(item.time * 1000).toISOString(),
      points: item.score ?? 0,
      commentCount: item.descendants ?? 0,
      hnUrl: `https://news.ycombinator.com/item?id=${item.id}`,
    });
  }
  return stories;
}

function walkComments(node: AlgoliaItem, out: string[]): void {
  if (node.text) out.push(node.text);
  for (const child of node.children ?? []) walkComments(child, out);
}

export async function fetchCommentTexts(storyId: number): Promise<string[]> {
  try {
    const item = await getJson<AlgoliaItem>(`${ALGOLIA}/items/${storyId}`);
    const texts: string[] = [];
    walkComments(item, texts);
    return texts;
  } catch (err) {
    console.warn(`Algolia item ${storyId} failed, trying Firebase:`, err);
    return fetchFirebaseComments(storyId);
  }
}

async function fetchFirebaseComments(storyId: number, depth = 0): Promise<string[]> {
  if (depth > 4) return [];
  const item = await getJson<{ text?: string; kids?: number[]; deleted?: boolean; dead?: boolean }>(
    `${FIREBASE}/item/${storyId}.json`,
  );
  if (!item || item.deleted || item.dead) return [];
  const texts = item.text ? [item.text] : [];
  for (const kid of (item.kids ?? []).slice(0, 40)) {
    texts.push(...(await fetchFirebaseComments(kid, depth + 1)));
  }
  return texts;
}
