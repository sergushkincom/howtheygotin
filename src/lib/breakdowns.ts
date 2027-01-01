import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export interface Claim {
  claim: string;
  quote: string;
  sourceUrl: string;
  attribution: string;
}

export interface TimelineEvent {
  date: string;
  event: string;
  quote: string;
  sourceUrl: string;
  attribution: string;
}

export interface AttackStep {
  id: string;
  label: string;
  detail?: string;
}

export interface Source {
  id: string;
  title: string;
  url: string;
  publisher: string;
  kind: string;
  retrievedAt: string;
}

export interface Breakdown {
  slug: string;
  status: string;
  title: string;
  dek: string;
  organization: string;
  incidentDate: string;
  publishedAt?: string;
  reviewedBy?: string;
  sampleNote?: string;
  sources: Source[];
  whatHappened: Claim[];
  entryPoint: Claim[];
  rootCause: Claim[];
  whatMadeItWorse: Claim[];
  whatFixedIt: Claim[];
  lessons: Claim[];
  timeline: TimelineEvent[];
  attackPath: AttackStep[];
}

const PUBLISHED_DIR = path.resolve("published");

export async function loadPublished(): Promise<Breakdown[]> {
  const files = (await readdir(PUBLISHED_DIR)).filter((f) => f.endsWith(".json"));
  const items: Breakdown[] = [];
  for (const file of files) {
    const raw = JSON.parse(await readFile(path.join(PUBLISHED_DIR, file), "utf8")) as Breakdown;
    if (raw.slug && raw.title) items.push(raw);
  }
  return items.sort((a, b) => b.incidentDate.localeCompare(a.incidentDate));
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}
