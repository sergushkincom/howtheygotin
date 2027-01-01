import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { looksLikeIncident, dedupeStories, guessOrganization } from "./classify.ts";
import { extractBreakdown, readLlmConfig } from "./extract.ts";
import { fetchSourceText } from "./fetch-page.ts";
import { fetchCommentTexts, searchRecentStories } from "./hn.ts";
import { candidateToMarkdown } from "./markdown.ts";
import { primarySources, rankSources } from "./sources.ts";
import type { Breakdown, DraftCandidate, HnStory } from "./types.ts";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "incident";
}

export async function collectDrafts(opts?: {
  now?: Date;
  outDir?: string;
  stories?: HnStory[];
}): Promise<DraftCandidate[]> {
  const now = opts?.now ?? new Date();
  const outDir = opts?.outDir ?? path.resolve("drafts");
  await mkdir(outDir, { recursive: true });

  const rawStories = opts?.stories ?? (await searchRecentStories(now, 48));
  const stories = rawStories.filter(looksLikeIncident);
  const clusters = dedupeStories(stories);
  const llm = readLlmConfig();
  const drafts: DraftCandidate[] = [];

  for (const cluster of clusters) {
    const organizationGuess = guessOrganization(cluster[0]?.title ?? "incident");
    const commentTexts: string[] = [];
    for (const story of cluster) {
      commentTexts.push(...(await fetchCommentTexts(story.id)));
    }
    const sources = rankSources(
      cluster.map((s) => s.url),
      commentTexts,
      organizationGuess,
    );
    const primary = primarySources(sources);
    const notes: string[] = [];
    let status: DraftCandidate["status"] = "waiting";
    let breakdown: Breakdown | null = null;
    let llmUsed = false;

    if (primary.length === 0) {
      notes.push("No primary source yet (company, regulator, or researcher). Waiting rather than guessing.");
    } else {
      status = "needs-review";
      notes.push("Primary sources found. Awaiting review before any publication.");
    }

    if (llm && primary.length > 0) {
      const sourceTexts = new Map<string, string>();
      for (const source of primary.slice(0, 5)) {
        const text = await fetchSourceText(source.url);
        if (text) sourceTexts.set(source.url, text);
      }
      try {
        const extracted = await extractBreakdown({
          config: llm,
          organization: organizationGuess,
          sources: primary,
          sourceTexts,
        });
        llmUsed = true;
        if (extracted && (extracted.whatHappened?.length || extracted.entryPoint?.length || extracted.rootCause?.length)) {
          status = "extracted";
          const slug = slugify(`${organizationGuess}-${cluster[0]?.id ?? "x"}`);
          breakdown = {
            slug,
            status: "draft",
            title: extracted.title || `${organizationGuess}: draft breakdown`,
            dek: extracted.dek || "Draft extracted from primary sources. Not published.",
            organization: extracted.organization || organizationGuess,
            incidentDate: extracted.incidentDate || cluster[0]?.createdAt.slice(0, 10) || now.toISOString().slice(0, 10),
            hnStories: cluster,
            sources: primary.slice(0, 5).map((s, i) => ({
              id: `src-${i + 1}`,
              title: s.url,
              url: s.url,
              publisher: s.host,
              kind: s.kind,
              retrievedAt: now.toISOString(),
            })),
            whatHappened: extracted.whatHappened ?? [],
            entryPoint: extracted.entryPoint ?? [],
            rootCause: extracted.rootCause ?? [],
            whatMadeItWorse: extracted.whatMadeItWorse ?? [],
            whatFixedIt: extracted.whatFixedIt ?? [],
            lessons: extracted.lessons ?? [],
            timeline: extracted.timeline ?? [],
            attackPath: extracted.attackPath ?? [],
          };
          notes.push("LLM extraction ran. Claims without a verbatim quote in the fetched source were dropped.");
        } else {
          notes.push("LLM ran but produced no quote-verified claims.");
        }
      } catch (err) {
        notes.push(`LLM extraction failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else if (!llm) {
      notes.push("No LLM_API_KEY secret. Collected candidates and sources only.");
    }

    const id = `${now.toISOString().slice(0, 10)}-${slugify(organizationGuess)}-${cluster[0]?.id ?? "0"}`;
    const candidate: DraftCandidate = {
      id,
      status,
      createdAt: now.toISOString(),
      organizationGuess,
      stories: cluster,
      sources,
      primarySources: primary,
      notes,
      breakdown,
      llmUsed,
    };
    drafts.push(candidate);
    await writeFile(path.join(outDir, `${id}.json`), JSON.stringify(candidate, null, 2) + "\n");
    await writeFile(path.join(outDir, `${id}.md`), candidateToMarkdown(candidate));
  }

  const index = {
    generatedAt: now.toISOString(),
    storyCount: stories.length,
    clusterCount: drafts.length,
    llmEnabled: Boolean(llm),
    drafts: drafts.map((d) => ({ id: d.id, status: d.status, organizationGuess: d.organizationGuess })),
  };
  await writeFile(path.join(outDir, "index.json"), JSON.stringify(index, null, 2) + "\n");
  return drafts;
}
