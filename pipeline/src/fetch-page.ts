import { shouldSkipFetch } from "./blocklist.ts";
import { htmlToText } from "./quote.ts";

const UA = "HowTheyGotIn/0.1 (+https://github.com/sergushkincom/howtheygotin; research)";
const MAX_BYTES = 1_500_000;

export async function fetchSourceText(url: string): Promise<string | null> {
  if (shouldSkipFetch(url)) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1" },
      redirect: "follow",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const sliced = buf.subarray(0, MAX_BYTES).toString("utf8");
    const ctype = res.headers.get("content-type") ?? "";
    if (ctype.includes("html") || sliced.includes("<html") || sliced.includes("<body")) {
      return htmlToText(sliced);
    }
    return sliced;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
