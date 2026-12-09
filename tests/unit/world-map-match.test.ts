import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { matchCountries, type GeoJsonFeature } from "@/components/viz/WorldChoropleth";

const { features } = JSON.parse(readFileSync("public/world.geojson", "utf8")) as {
  features: GeoJsonFeature[];
};

describe("matchCountries", () => {
  it("scales by drawn countries only, ignoring Unknown and shapeless ones", () => {
    const m = matchCountries(features, [
      { name: "Unknown", views: 2000, visitors: 900 },
      { name: "SG", views: 800, visitors: 400 }, // too small for this map
      { name: "DE", views: 300, visitors: 120 },
      { name: "TR", views: 100, visitors: 40 },
    ]);
    expect(m.maxVisitors).toBe(120);
    expect(m.shownCountries).toBe(2);
    expect(m.byA2.get("TR")?.visitors).toBe(40);
  });

  it("keeps the scale at 1 with no matches", () => {
    expect(matchCountries(features, [{ name: "Unknown", views: 5, visitors: 5 }]).maxVisitors).toBe(1);
  });
});
