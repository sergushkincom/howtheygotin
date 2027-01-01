import { describe, expect, it } from "vitest";
import { htmlToText, normalizeText, quoteFoundInSource } from "../src/quote.ts";

describe("quote check", () => {
  it("finds a verbatim quote after whitespace normalization", () => {
    const source = "The username and password of the service account had been saved into the employee’s personal Google account.";
    expect(
      quoteFoundInSource(
        "The username and password of the service account had been saved into the employee's personal Google account.",
        source,
      ),
    ).toBe(true);
  });

  it("drops a quote that is not in the source", () => {
    expect(quoteFoundInSource("This sentence was never published by the company.", "A different paragraph entirely.")).toBe(
      false,
    );
  });

  it("rejects very short quotes", () => {
    expect(quoteFoundInSource("too short", "too short")).toBe(false);
  });

  it("strips tags from html", () => {
    expect(normalizeText(htmlToText("<p>Hello <b>world</b></p>"))).toBe("Hello world");
  });
});
