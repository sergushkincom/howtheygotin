import type { Breakdown, DraftCandidate } from "./types.ts";

function claimBlock(title: string, claims: Breakdown["whatHappened"]): string {
  if (!claims.length) return `## ${title}\n\n_No verified claims yet._\n`;
  const body = claims
    .map(
      (c) =>
        `- ${c.claim}\n  - Quote: "${c.quote}"\n  - ${c.attribution}: ${c.sourceUrl}`,
    )
    .join("\n");
  return `## ${title}\n\n${body}\n`;
}

export function breakdownToMarkdown(b: Breakdown): string {
  return [
    `# ${b.title}`,
    "",
    b.dek,
    "",
    `Organization: ${b.organization}`,
    `Incident date: ${b.incidentDate}`,
    `Status: ${b.status}`,
    "",
    claimBlock("What happened", b.whatHappened),
    claimBlock("Entry point", b.entryPoint),
    claimBlock("Root cause", b.rootCause),
    claimBlock("What made it worse", b.whatMadeItWorse),
    claimBlock("What fixed it", b.whatFixedIt),
    claimBlock("Lessons", b.lessons),
    "## Timeline",
    "",
    ...b.timeline.map((t) => `- ${t.date}: ${t.event} — "${t.quote}" (${t.attribution}, ${t.sourceUrl})`),
    "",
    "## Sources",
    "",
    ...b.sources.map((s) => `- ${s.publisher}: ${s.title} — ${s.url}`),
    "",
  ].join("\n");
}

export function candidateToMarkdown(c: DraftCandidate): string {
  const lines = [
    `# Draft candidate: ${c.organizationGuess}`,
    "",
    `Status: ${c.status}`,
    `LLM used: ${c.llmUsed ? "yes" : "no"}`,
    "",
    "## HN stories",
    "",
    ...c.stories.map((s) => `- ${s.title} — ${s.hnUrl}${s.url ? ` (story URL: ${s.url})` : ""}`),
    "",
    "## Ranked sources",
    "",
    ...c.sources.map((s) => `- [${s.kind}] ${s.url} (found in ${s.foundIn})`),
    "",
    "## Notes",
    "",
    ...c.notes.map((n) => `- ${n}`),
    "",
  ];
  if (c.breakdown) {
    lines.push(breakdownToMarkdown(c.breakdown));
  }
  return lines.join("\n");
}
