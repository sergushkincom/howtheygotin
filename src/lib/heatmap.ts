export interface DayCount {
  date: string;
  published: number;
  drafts: number;
  slugs: string[];
}

export interface HeatmapCell {
  date: string;
  inRange: boolean;
  published: number;
  drafts: number;
  slugs: string[];
  level: number;
}

export interface HeatmapWeek {
  days: HeatmapCell[];
  monthLabel: string | null;
}

export interface HeatmapModel {
  start: string;
  end: string;
  weeks: HeatmapWeek[];
  publishedTotal: number;
  draftTotal: number;
  maxPublished: number;
  olderYears: number[];
}

const DAY_MS = 86_400_000;

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function parseIsoDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function addDays(iso: string, days: number): string {
  return isoDate(new Date(parseIsoDate(iso).getTime() + days * DAY_MS));
}

export function startOfWeekSunday(iso: string): string {
  const d = parseIsoDate(iso);
  return addDays(iso, -d.getUTCDay());
}

export function levelForCount(count: number, max: number): number {
  if (count <= 0) return 0;
  if (max <= 1) return 4;
  const ratio = count / max;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

export function monthShort(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(parseIsoDate(iso));
}

export function buildHeatmap(opts: {
  end: string;
  published: Array<{ date: string; slug: string }>;
  drafts?: Array<{ date: string }>;
  weeks?: number;
}): HeatmapModel {
  const weekCount = opts.weeks ?? 53;
  const end = opts.end;
  const endWeekStart = startOfWeekSunday(end);
  const start = addDays(endWeekStart, -(weekCount - 1) * 7);

  const publishedMap = new Map<string, { count: number; slugs: string[] }>();
  for (const item of opts.published) {
    const current = publishedMap.get(item.date) ?? { count: 0, slugs: [] };
    current.count += 1;
    current.slugs.push(item.slug);
    publishedMap.set(item.date, current);
  }

  const draftMap = new Map<string, number>();
  for (const item of opts.drafts ?? []) {
    draftMap.set(item.date, (draftMap.get(item.date) ?? 0) + 1);
  }

  const maxPublished = Math.max(0, ...[...publishedMap.values()].map((v) => v.count));
  const weeks: HeatmapWeek[] = [];
  let publishedTotal = 0;
  let draftTotal = 0;
  let lastMonth = "";
  let lastLabeledWeek = -3;

  for (let w = 0; w < weekCount; w += 1) {
    const weekStart = addDays(start, w * 7);
    const days: HeatmapCell[] = [];
    for (let d = 0; d < 7; d += 1) {
      const date = addDays(weekStart, d);
      const inRange = date >= start && date <= end;
      const published = inRange ? (publishedMap.get(date)?.count ?? 0) : 0;
      const drafts = inRange ? (draftMap.get(date) ?? 0) : 0;
      const slugs = inRange ? (publishedMap.get(date)?.slugs ?? []) : [];
      if (inRange) {
        publishedTotal += published;
        draftTotal += drafts;
      }
      days.push({
        date,
        inRange,
        published,
        drafts,
        slugs,
        level: inRange ? levelForCount(published, Math.max(maxPublished, 1)) : 0,
      });
    }
    const firstInRange = days.find((day) => day.inRange);
    const month = firstInRange ? monthShort(firstInRange.date) : null;
    const monthChanged = Boolean(month && month !== lastMonth);
    const monthLabel = monthChanged && w - lastLabeledWeek >= 3 ? month : null;
    if (month) lastMonth = month;
    if (monthLabel) lastLabeledWeek = w;
    weeks.push({ days, monthLabel });
  }

  const olderYears = [
    ...new Set(
      opts.published
        .map((item) => item.date)
        .filter((date) => date < start)
        .map((date) => Number(date.slice(0, 4))),
    ),
  ].sort((a, b) => a - b);

  return {
    start,
    end,
    weeks,
    publishedTotal,
    draftTotal,
    maxPublished,
    olderYears,
  };
}

export function buildYearHeatmap(
  year: number,
  published: Array<{ date: string; slug: string }>,
  drafts: Array<{ date: string }> = [],
): HeatmapModel {
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;
  const startWeek = startOfWeekSunday(start);
  const endWeek = startOfWeekSunday(end);
  const weeks =
    Math.round((parseIsoDate(endWeek).getTime() - parseIsoDate(startWeek).getTime()) / (7 * DAY_MS)) + 1;
  const model = buildHeatmap({
    end,
    published: published.filter((item) => item.date >= start && item.date <= end),
    drafts: drafts.filter((item) => item.date >= start && item.date <= end),
    weeks,
  });
  const weeksClipped = model.weeks.map((week) => ({
    ...week,
    days: week.days.map((day) =>
      day.date < start || day.date > end
        ? { ...day, inRange: false, published: 0, drafts: 0, slugs: [], level: 0 }
        : day,
    ),
  }));
  return { ...model, start, end, weeks: weeksClipped };
}
