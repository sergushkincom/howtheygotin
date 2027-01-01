import type { APIRoute } from "astro";
import { loadPublished } from "../lib/breakdowns";

export const GET: APIRoute = async ({ site }) => {
  const files = await loadPublished();
  const urls = ["/", "/method", ...files.map((f) => `/files/${f.slug}`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${new URL(u, site).href}</loc></url>`)
  .join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
