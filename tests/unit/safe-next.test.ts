import { describe, it, expect } from "vitest";
import { safeNextUrl } from "@/lib/safe-next";

const ORIGIN = "https://spidy.example";

describe("safeNextUrl", () => {
  it("keeps same-site paths with their query and hash", () => {
    expect(safeNextUrl("/dashboard/sites/abc?range=30d#top", ORIGIN)).toBe(
      "/dashboard/sites/abc?range=30d#top"
    );
  });

  it.each(["/\t/evil.com", "/\n/evil.com", "//evil.com", "/\\evil.com", "https://evil.com/x", "javascript:alert(1)"])(
    "rejects off-site target %j",
    (next) => expect(safeNextUrl(next, ORIGIN)).toBe("/dashboard")
  );

  it("falls back when next is missing", () => {
    expect(safeNextUrl(null, ORIGIN)).toBe("/dashboard");
  });
});
