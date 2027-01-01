const CURLY: Record<string, string> = {
  "\u2018": "'",
  "\u2019": "'",
  "\u201C": '"',
  "\u201D": '"',
  "\u00A0": " ",
};

export function normalizeText(input: string): string {
  let out = input.normalize("NFKC");
  for (const [from, to] of Object.entries(CURLY)) {
    out = out.split(from).join(to);
  }
  return out.replace(/\s+/g, " ").trim();
}

export function quoteFoundInSource(quote: string, sourceText: string): boolean {
  const q = normalizeText(quote);
  if (q.length < 12) return false;
  const hay = normalizeText(sourceText);
  return hay.includes(q);
}

export function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));
}
