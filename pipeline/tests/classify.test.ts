import { describe, expect, it } from "vitest";
import { dedupeStories, guessOrganization, looksLikeIncident } from "../src/classify.ts";
import type { HnStory } from "../src/types.ts";

function story(partial: Partial<HnStory> & { id: number; title: string }): HnStory {
  return {
    url: null,
    createdAt: "2027-01-01T00:00:00Z",
    points: 10,
    commentCount: 2,
    hnUrl: `https://news.ycombinator.com/item?id=${partial.id}`,
    ...partial,
  };
}

describe("classify", () => {
  it("keeps breach stories and drops memory leak posts", () => {
    expect(looksLikeIncident({ title: "Okta support system breach", url: "https://sec.okta.com/x" })).toBe(true);
    expect(looksLikeIncident({ title: "Fixing a memory leak in our cache", url: null })).toBe(false);
  });

  it("guesses an organization from the title", () => {
    expect(guessOrganization("Okta says support system was accessed")).toMatch(/Okta/i);
  });

  it("clusters stories about the same incident", () => {
    const clusters = dedupeStories([
      story({ id: 1, title: "Okta support breach", url: "https://sec.okta.com/a" }),
      story({ id: 2, title: "Okta support system breach update", url: "https://sec.okta.com/b" }),
      story({ id: 3, title: "Unrelated ransomware at OtherCorp", url: "https://other.example/x" }),
    ]);
    expect(clusters.length).toBe(2);
  });
});
