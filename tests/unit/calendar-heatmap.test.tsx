import { describe, it, expect } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CalendarHeatmap } from "@/components/viz/CalendarHeatmap";

describe("CalendarHeatmap", () => {
  it("adds up hourly points of the same day (24h range)", () => {
    const html = renderToStaticMarkup(
      <CalendarHeatmap
        data={[
          { date: "2026-12-08 23:00:00+00", views: 2 },
          { date: "2026-12-09 10:00:00+00", views: 3 },
          { date: "2026-12-09 11:00:00+00", views: 4 },
        ]}
      />
    );
    expect(html).toContain("Peak daily views: 7");
  });
});
