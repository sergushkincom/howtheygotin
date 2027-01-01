import { describe, expect, it } from "vitest";
import { dropUnverifiedClaims, parseModelJson, readLlmConfig } from "../src/extract.ts";

describe("extract", () => {
  it("does not enable the LLM without a key", () => {
    expect(readLlmConfig({})).toBeNull();
    expect(readLlmConfig({ LLM_API_KEY: "sk-test", LLM_PROVIDER: "anthropic" })?.provider).toBe("anthropic");
  });

  it("parses fenced json", () => {
    const parsed = parseModelJson('```json\n{"title":"x"}\n```');
    expect(parsed?.title).toBe("x");
  });

  it("drops claims whose quotes are missing from the source", () => {
    const sourceTexts = new Map([["https://example.com/report", "The token was not rotated after the incident."]]);
    const cleaned = dropUnverifiedClaims(
      {
        whatHappened: [
          {
            claim: "kept",
            quote: "The token was not rotated after the incident.",
            sourceUrl: "https://example.com/report",
            attribution: "according to Example",
          },
          {
            claim: "dropped",
            quote: "Attackers used a zero-day in the VPN.",
            sourceUrl: "https://example.com/report",
            attribution: "according to Example",
          },
        ],
      },
      sourceTexts,
    );
    expect(cleaned.whatHappened).toHaveLength(1);
    expect(cleaned.whatHappened?.[0]?.claim).toBe("kept");
  });
});
