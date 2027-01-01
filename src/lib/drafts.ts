import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export interface DraftDay {
  date: string;
  id: string;
  organizationGuess: string;
}

const DRAFTS_DIR = path.resolve("drafts");

export async function loadDraftDays(): Promise<DraftDay[]> {
  let files: string[] = [];
  try {
    files = (await readdir(DRAFTS_DIR)).filter((f) => f.endsWith(".json") && f !== "index.json");
  } catch {
    return [];
  }

  const items: DraftDay[] = [];
  for (const file of files) {
    try {
      const raw = JSON.parse(await readFile(path.join(DRAFTS_DIR, file), "utf8")) as {
        id?: string;
        createdAt?: string;
        organizationGuess?: string;
        breakdown?: { incidentDate?: string } | null;
        stories?: Array<{ createdAt?: string }>;
      };
      const date =
        raw.breakdown?.incidentDate ??
        raw.stories?.[0]?.createdAt?.slice(0, 10) ??
        raw.createdAt?.slice(0, 10);
      if (!date) continue;
      items.push({
        date,
        id: raw.id ?? file.replace(/\.json$/, ""),
        organizationGuess: raw.organizationGuess ?? "Draft candidate",
      });
    } catch {
      // skip unreadable draft files
    }
  }
  return items;
}
