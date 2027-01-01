import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

const root = path.resolve(".");
const fontRegular = await readFile(path.join(root, "assets/fonts/Inter-Regular.ttf"));
const fontMedium = await readFile(path.join(root, "assets/fonts/Inter-Medium.ttf"));
const fontSemi = await readFile(path.join(root, "assets/fonts/Inter-SemiBold.ttf"));

const fonts = [
  { name: "Inter", data: fontRegular, weight: 400, style: "normal" },
  { name: "Inter", data: fontMedium, weight: 500, style: "normal" },
  { name: "Inter", data: fontSemi, weight: 600, style: "normal" },
];

function card({ kicker, title, dek }) {
  return {
    type: "div",
    props: {
      style: {
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#ffffff",
        color: "#171717",
        padding: "64px 72px",
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              justifyContent: "space-between",
              width: "1056px",
            },
            children: [
              {
                type: "div",
                props: {
                  style: { fontFamily: "Inter", fontSize: 28, fontWeight: 600 },
                  children: "How They Got In",
                },
              },
              {
                type: "div",
                props: {
                  style: { fontFamily: "Inter", fontSize: 22, color: "#525252", fontWeight: 500 },
                  children: kicker,
                },
              },
            ],
          },
        },
        {
          type: "div",
          props: {
            style: { display: "flex", flexDirection: "column", width: "1056px", marginTop: 96 },
            children: [
              {
                type: "div",
                props: {
                  style: {
                    fontFamily: "Inter",
                    fontSize: title.length > 64 ? 46 : 56,
                    fontWeight: 600,
                    lineHeight: 1.12,
                    letterSpacing: -1.2,
                    width: "1056px",
                  },
                  children: title,
                },
              },
              {
                type: "div",
                props: {
                  style: {
                    fontFamily: "Inter",
                    fontSize: 26,
                    color: "#525252",
                    lineHeight: 1.4,
                    marginTop: 22,
                    width: "1056px",
                  },
                  children: dek,
                },
              },
            ],
          },
        },
        {
          type: "div",
          props: {
            style: {
              fontFamily: "Inter",
              fontSize: 20,
              color: "#737373",
              width: "1056px",
              marginTop: 40,
            },
            children: "howtheygotin.sergushkin.dev",
          },
        },
      ],
    },
  };
}

async function renderPng(node, outPath) {
  const svg = await satori(node, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  await writeFile(outPath, png);
}

const outDir = path.join(root, "public/og");
await mkdir(outDir, { recursive: true });

await renderPng(
  card({
    kicker: "Incident files",
    title: "How attackers actually got in",
    dek: "Root-cause breakdowns with a verbatim quote and a primary-source link for every claim.",
  }),
  path.join(outDir, "default.png"),
);

await renderPng(
  card({
    kicker: "Method",
    title: "How a file gets made",
    dek: "HN threads, primary sources, quote checks, and a human review before anything is published.",
  }),
  path.join(outDir, "method.png"),
);

const published = path.join(root, "published");
for (const file of (await readdir(published)).filter((f) => f.endsWith(".json"))) {
  const data = JSON.parse(await readFile(path.join(published, file), "utf8"));
  await renderPng(
    card({
      kicker: data.organization ?? "File",
      title: data.title,
      dek: data.dek,
    }),
    path.join(outDir, `${data.slug}.png`),
  );
}

console.log("Wrote OG images to public/og");
