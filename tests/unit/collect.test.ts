import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Each call records the SQL text and bound values; site lookups answer from `sites`
const calls: { text: string; values: unknown[] }[] = [];
const sites = new Map<string, { id: string; domain: string }>();
vi.mock("@/lib/db", () => ({
  sql: (strings: TemplateStringsArray, ...values: unknown[]) => {
    const text = strings.join("?");
    calls.push({ text, values });
    if (text.includes("FROM sites")) {
      const site = sites.get(values[0] as string);
      return Promise.resolve(site ? [site] : []);
    }
    return Promise.resolve([]);
  },
}));

const { POST, resetSiteCacheForTesting } = await import("@/app/api/collect/route");

const IP = "198.51.100.23";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";

function hit(siteId: string): NextRequest {
  return new NextRequest("http://127.0.0.1/api/collect", {
    method: "POST",
    headers: { "user-agent": UA, "x-forwarded-for": `${IP}, 10.0.0.1`, origin: "https://example.com" },
    body: JSON.stringify({ site_id: siteId, path: "/a?token=secret", referrer: "https://t.co/x" }),
  });
}

describe("POST /api/collect", () => {
  beforeEach(() => {
    calls.length = 0;
    sites.clear();
    resetSiteCacheForTesting();
  });

  it("stores the event without the raw IP or query string", async () => {
    sites.set("s1", { id: "s1", domain: "example.com" });
    const res = await POST(hit("s1"));
    expect(res.status).toBe(204);

    const insert = calls.find((c) => c.text.includes("INSERT INTO events"));
    expect(insert).toBeDefined();
    const stored = JSON.stringify(insert!.values);
    expect(stored).not.toContain(IP);
    expect(stored).not.toContain("secret");
    expect(insert!.values).toContain("/a");
    expect(insert!.values).toContain("t.co");
  });

  it("decodes the city and keeps a 0 coordinate", async () => {
    sites.set("s1", { id: "s1", domain: "example.com" });
    const req = hit("s1");
    req.headers.set("x-vercel-ip-city", "S%C3%A3o%20Paulo");
    req.headers.set("x-vercel-ip-latitude", "0");
    req.headers.set("x-vercel-ip-longitude", "-46.6");
    expect((await POST(req)).status).toBe(204);
    const values = calls.find((c) => c.text.includes("INSERT INTO events"))!.values;
    expect(values).toContain("São Paulo");
    expect(values).toContain(0);
    expect(values).toContain(-46.6);
  });

  it("does not cache unknown sites, so a site created later is accepted", async () => {
    expect((await POST(hit("late"))).status).toBe(400);
    sites.set("late", { id: "late", domain: "example.com" });
    expect((await POST(hit("late"))).status).toBe(204);
  });
});
