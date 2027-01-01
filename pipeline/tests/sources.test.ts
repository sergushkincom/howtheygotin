import { describe, expect, it } from "vitest";
import { isBlockedUrl, shouldSkipFetch } from "../src/blocklist.ts";
import { extractLinks, primarySources, rankSources } from "../src/sources.ts";

describe("sources", () => {
  it("does not fetch thehackernews.com", () => {
    expect(isBlockedUrl("https://thehackernews.com/2024/01/example.html")).toBe(true);
    expect(shouldSkipFetch("https://thehackernews.com/2024/01/example.html")).toBe(true);
  });

  it("ranks company sources ahead of news", () => {
    const ranked = rankSources(
      ["https://techcrunch.com/okta-breach"],
      ['Primary write-up: https://sec.okta.com/articles/root-cause and filing https://www.sec.gov/Archives/example'],
      "Okta",
    );
    expect(ranked[0]?.kind).toBe("company");
    expect(primarySources(ranked).some((s) => s.kind === "regulator")).toBe(true);
  });

  it("extracts urls from comments", () => {
    expect(extractLinks('see https://blog.cloudflare.com/thanksgiving-2023-security-incident/.')).toEqual([
      "https://blog.cloudflare.com/thanksgiving-2023-security-incident/",
    ]);
  });
});
