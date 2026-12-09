import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Each test sets how the next INSERT fails; other queries succeed
let insertError: unknown = null;
vi.mock("@/lib/db", () => ({
  sql: async (strings: TemplateStringsArray) => {
    const text = strings.join("?");
    if (text.includes("INSERT INTO") && insertError) throw insertError;
    if (text.includes("count(*)")) return [{ count: 0 }];
    return [];
  },
}));
vi.mock("@/lib/rate-limit", () => ({ checkRateLimit: async () => ({ allowed: true, remaining: 4 }) }));
vi.mock("@/lib/auth", async (orig) => ({
  ...(await orig<typeof import("@/lib/auth")>()),
  getSessionUser: async () => ({ id: "00000000-0000-0000-0000-000000000001", email: "o@x.io" }),
  hashPassword: async () => "hash",
}));

const register = await import("@/app/api/auth/register/route");
const sites = await import("@/app/api/sites/route");

const post = (url: string, body: object) =>
  new NextRequest(`http://127.0.0.1${url}`, { method: "POST", body: JSON.stringify(body) });
const unique = (constraint: string) =>
  Object.assign(new Error(`duplicate key value violates unique constraint "${constraint}"`), {
    code: "23505",
    constraint,
  });

describe("unique conflicts decided by the database", () => {
  beforeEach(() => {
    insertError = null;
  });

  it("a taken email gets the friendly 400, not a 500", async () => {
    insertError = unique("users_email_key");
    const res = await register.POST(post("/api/auth/register", { email: "a@b.co", password: "long-enough-pw" }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/Unable to complete registration/);
  });

  it("a taken domain gets 'already exists', not a 500", async () => {
    insertError = unique("sites_domain_key");
    const res = await sites.POST(post("/api/sites", { domain: "example.com" }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("A site with this domain already exists");
  });

  it("any other insert failure is still a 500", async () => {
    insertError = new Error("connection reset");
    const res = await sites.POST(post("/api/sites", { domain: "example.com" }));
    expect(res.status).toBe(500);
  });
});
