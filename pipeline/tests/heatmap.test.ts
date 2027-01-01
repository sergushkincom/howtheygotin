import { describe, expect, it } from "vitest";
import { buildHeatmap, buildYearHeatmap, levelForCount, startOfWeekSunday } from "../../src/lib/heatmap.ts";

describe("heatmap", () => {
  it("starts weeks on Sunday", () => {
    expect(startOfWeekSunday("2027-01-01")).toBe("2026-12-27");
  });

  it("counts published files on their incident date", () => {
    const model = buildHeatmap({
      end: "2027-01-01",
      published: [{ date: "2026-12-30", slug: "example" }],
      weeks: 4,
    });
    const cell = model.weeks.flatMap((w) => w.days).find((d) => d.date === "2026-12-30");
    expect(cell?.published).toBe(1);
    expect(cell?.slugs).toEqual(["example"]);
    expect(model.publishedTotal).toBe(1);
  });

  it("records older published years outside the 12-month window", () => {
    const model = buildHeatmap({
      end: "2027-01-01",
      published: [{ date: "2023-09-28", slug: "okta-support-system-2023" }],
    });
    expect(model.publishedTotal).toBe(0);
    expect(model.olderYears).toEqual([2023]);
  });

  it("builds a year grid that includes the Okta date", () => {
    const model = buildYearHeatmap(2023, [{ date: "2023-09-28", slug: "okta-support-system-2023" }]);
    const cell = model.weeks.flatMap((w) => w.days).find((d) => d.date === "2023-09-28");
    expect(cell?.published).toBe(1);
    expect(model.weeks.some((w) => w.monthLabel === "Sept" || w.monthLabel === "Sep")).toBe(true);
  });

  it("maps a single hit to the darkest shade", () => {
    expect(levelForCount(0, 1)).toBe(0);
    expect(levelForCount(1, 1)).toBe(4);
  });
});
