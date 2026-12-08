import { readFileSync } from "node:fs";
import { transformSync } from "esbuild";
import { describe, expect, it } from "vitest";

const served = readFileSync("public/a.js", "utf8");
const bytes = Buffer.byteLength(served);

describe("tracker build", () => {
  it("serves a tracker under 1 KB", () => {
    expect(bytes).toBeLessThan(1024);
  });

  it("matches the minified source (run pnpm build:tracker)", () => {
    const source = readFileSync("scripts/tracker.src.js", "utf8");
    expect(served.trim()).toBe(transformSync(source, { minify: true }).code.trim());
  });

  it("states the real byte count on the landing page", () => {
    const landing = readFileSync("app/(marketing)/page.tsx", "utf8");
    expect(landing).toContain(`${bytes}-byte tag`);
    expect(landing).toContain(`${bytes} bytes`);
  });
});
