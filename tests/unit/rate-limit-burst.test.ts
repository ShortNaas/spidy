import { describe, it, expect, vi, beforeEach } from "vitest";

// In-memory auth_attempts; every query yields to the event loop like a real round trip
const attempts: string[] = [];
vi.mock("@/lib/db", () => ({
  sql: async (strings: TemplateStringsArray, ...values: unknown[]) => {
    await new Promise((r) => setTimeout(r, 0));
    const text = strings.join("?");
    if (text.includes("INSERT INTO auth_attempts")) {
      attempts.push(values[0] as string);
      return [];
    }
    return [{ count: attempts.filter((k) => k === values[0]).length }];
  },
}));

const { checkRateLimit } = await import("@/lib/rate-limit");

describe("checkRateLimit", () => {
  beforeEach(() => {
    attempts.length = 0;
  });

  it("allows exactly the limit one request at a time", async () => {
    const results = [];
    for (let i = 0; i < 12; i++) results.push((await checkRateLimit("login:", "a@b.c", 10, 900)).allowed);
    expect(results.filter(Boolean)).toHaveLength(10);
    expect(results.slice(10)).toEqual([false, false]);
  });

  it("does not let a parallel burst past the limit", async () => {
    const burst = await Promise.all(
      Array.from({ length: 100 }, () => checkRateLimit("login:", "a@b.c", 10, 900))
    );
    expect(burst.filter((r) => r.allowed).length).toBeLessThanOrEqual(10);
  });
});
