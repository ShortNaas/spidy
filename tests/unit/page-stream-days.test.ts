import { describe, expect, it } from "vitest";
import { everyDay } from "@/components/viz/PageStream";

describe("everyDay (streamgraph x-axis)", () => {
  it("fills quiet days between the first and last date", () => {
    expect(everyDay(["2026-03-02", "2026-03-06"])).toEqual([
      "2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05", "2026-03-06",
    ]);
  });

  it("crosses month ends and keeps a single day", () => {
    expect(everyDay(["2026-02-27", "2026-03-01"])).toEqual(["2026-02-27", "2026-02-28", "2026-03-01"]);
    expect(everyDay(["2026-03-02"])).toEqual(["2026-03-02"]);
  });
});
