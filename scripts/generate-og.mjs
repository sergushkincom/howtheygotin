import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

const root = path.resolve(".");
const fontRegular = await readFile(path.join(root, "assets/fonts/LiberationSerif-Regular.ttf"));
const fontBold = await readFile(path.join(root, "assets/fonts/LiberationSerif-Bold.ttf"));
const fontSans = await readFile(path.join(root, "assets/fonts/LiberationSans-Regular.ttf"));

const fonts = [
  { name: "Liberation Serif", data: fontRegular, weight: 400, style: "normal" },
  { name: "Liberation Serif", data: fontBold, weight: 700, style: "normal" },
  { name: "Liberation Sans", data: fontSans, weight: 400, style: "normal" },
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
        backgroundColor: "#f3eee4",
        color: "#1b1814",
        padding: "56px 64px",
        borderLeft: "18px solid #9c2f1b",
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              justifyContent: "space-between",
              width: "1072px",
            },
            children: [
              {
                type: "div",
                props: {
                  style: { fontFamily: "Liberation Serif", fontSize: 34 },
                  children: "How They Got In",
                },
              },
              {
                type: "div",
                props: {
                  style: { fontFamily: "Liberation Sans", fontSize: 22, color: "#9c2f1b" },
                  children: kicker,
                },
              },
            ],
          },
        },
        {
          type: "div",
          props: {
            style: { display: "flex", flexDirection: "column", width: "1072px", marginTop: 88 },
            children: [
              {
                type: "div",
                props: {
                  style: {
                    fontFamily: "Liberation Serif",
                    fontSize: title.length > 64 ? 48 : 58,
                    lineHeight: 1.15,
                    width: "1072px",
                  },
                  children: title,
                },
              },
              {
                type: "div",
                props: {
                  style: {
                    fontFamily: "Liberation Sans",
                    fontSize: 26,
                    color: "#5e584e",
                    lineHeight: 1.35,
                    marginTop: 18,
                    width: "1072px",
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
            style: { fontFamily: "Liberation Sans", fontSize: 20, color: "#5e584e", width: "1072px", marginTop: 36 },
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
