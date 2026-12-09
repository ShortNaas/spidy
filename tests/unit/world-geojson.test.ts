import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The map colors a shape when its a2 equals the stored country (Vercel's ISO alpha-2 header)
const world = JSON.parse(readFileSync("public/world.geojson", "utf8")) as {
  features: { properties: { name: string; a2?: string } }[];
};
const codes = new Set(world.features.map((f) => f.properties.a2));

describe("world.geojson", () => {
  it("tags every shape with a current ISO alpha-2 code", () => {
    const bad = world.features
      .filter(({ properties: { a2 } }) => !a2 || Intl.getCanonicalLocales(`und-${a2}`)[0] !== `und-${a2}`)
      .map((f) => f.properties.name);
    expect(bad).toEqual([]);
  });

  it("covers countries the old 30-entry table missed", () => {
    for (const c of ["FR", "RU", "TR", "UA", "AR", "ID", "EG", "NG", "VN", "AE", "MY", "GB", "US"]) {
      expect(codes, c).toContain(c);
    }
  });
});
