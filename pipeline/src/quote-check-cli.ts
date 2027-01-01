import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fetchSourceText } from "./fetch-page.ts";
import { quoteFoundInSource } from "./quote.ts";
import type { Breakdown, Claim, TimelineEvent } from "./types.ts";

function allClaims(b: Breakdown): Array<Claim | TimelineEvent> {
  return [
    ...b.whatHappened,
    ...b.entryPoint,
    ...b.rootCause,
    ...b.whatMadeItWorse,
    ...b.whatFixedIt,
    ...b.lessons,
    ...b.timeline,
  ];
}

async function loadBreakdowns(dir: string): Promise<Breakdown[]> {
  const files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  const out: Breakdown[] = [];
  for (const file of files) {
    const raw = JSON.parse(await readFile(path.join(dir, file), "utf8")) as Breakdown;
    if (raw.slug && raw.whatHappened) out.push(raw);
  }
  return out;
}

const live = process.argv.includes("--live");
const dirs = ["published", "drafts"];
let failed = 0;

for (const dir of dirs) {
  let breakdowns: Breakdown[] = [];
  try {
    breakdowns = await loadBreakdowns(dir);
  } catch {
    continue;
  }
  for (const b of breakdowns) {
    const texts = new Map<string, string>();
    if (live) {
      for (const source of b.sources) {
        const text = await fetchSourceText(source.url);
        if (text) texts.set(source.url, text);
      }
    } else {
      for (const source of b.sources) {
        try {
          const fixture = await readFile(path.join("fixtures", `${source.id}.txt`), "utf8");
          texts.set(source.url, fixture);
        } catch {
          // drafts may not have fixtures
        }
      }
    }
    for (const claim of allClaims(b)) {
      const text = texts.get(claim.sourceUrl);
      if (!text) {
        if (dir === "published") {
          console.error(`Missing source text for ${b.slug}: ${claim.sourceUrl}`);
          failed += 1;
        }
        continue;
      }
      if (!quoteFoundInSource(claim.quote, text)) {
        console.error(`Quote not found in ${claim.sourceUrl}: ${claim.quote}`);
        failed += 1;
      }
    }
  }
}

if (failed) {
  console.error(`Quote check failed: ${failed} problem(s)`);
  process.exit(1);
}
console.log("Quote check passed");
