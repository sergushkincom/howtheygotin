import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { quoteFoundInSource } from "../src/quote.ts";
import type { Breakdown, Claim, TimelineEvent } from "../src/types.ts";

describe("published example", () => {
  it("keeps every quote inside the saved source fixtures", async () => {
    const breakdown = JSON.parse(
      await readFile("published/okta-support-system-2023.json", "utf8"),
    ) as Breakdown;
    const texts = new Map<string, string>();
    for (const source of breakdown.sources) {
      texts.set(source.url, await readFile(`fixtures/${source.id}.txt`, "utf8"));
    }
    const claims: Array<Claim | TimelineEvent> = [
      ...breakdown.whatHappened,
      ...breakdown.entryPoint,
      ...breakdown.rootCause,
      ...breakdown.whatMadeItWorse,
      ...breakdown.whatFixedIt,
      ...breakdown.lessons,
      ...breakdown.timeline,
    ];
    expect(claims.length).toBeGreaterThan(8);
    for (const claim of claims) {
      const text = texts.get(claim.sourceUrl);
      expect(text, claim.sourceUrl).toBeTruthy();
      expect(quoteFoundInSource(claim.quote, text ?? ""), claim.quote).toBe(true);
      expect(claim.attribution.toLowerCase()).toContain("according to");
    }
  });
});
