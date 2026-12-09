import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// DESIGN.md: text sizes come from the role tokens (text-body, text-label, ...), never a raw size.
// The wordmark is a logo, not a role, so its lines are exempt.
const RAW_SIZE = /\btext-(\[[\d.]+(px|rem|em)\]|xs|sm|base|lg|[2-9]?xl)\b/;

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return tsxFiles(path);
    return e.name.endsWith(".tsx") ? [path] : [];
  });
}

describe("type tokens", () => {
  it("uses role tokens instead of raw text sizes", () => {
    const offenders = ["app", "components"].flatMap(tsxFiles).flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .map((line, i) => ({ line, at: `${file}:${i + 1}` }))
        .filter(
          ({ line }) =>
            RAW_SIZE.test(line) && !line.includes("Wordmark") && !file.endsWith("Wordmark.tsx")
        )
        .map(({ at }) => at)
    );
    expect(offenders).toEqual([]);
  });
});
