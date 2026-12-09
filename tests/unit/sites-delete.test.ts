import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const OWNER = "00000000-0000-0000-0000-000000000001";
// Rows: [id, user_id, domain]; DELETE matches like the real WHERE clause
let sites: [string, string, string][] = [];
vi.mock("@/lib/db", () => ({
  sql: async (strings: TemplateStringsArray, ...values: unknown[]) => {
    if (!strings.join("?").includes("DELETE FROM sites")) return [];
    const [id, userId, domain] = values;
    const hit = sites.find((s) => s[0] === id && s[1] === userId && s[2] === domain);
    if (!hit) return [];
    sites = sites.filter((s) => s !== hit);
    return [{ id: hit[0] }];
  },
}));
let signedIn = true;
vi.mock("@/lib/auth", async (orig) => ({
  ...(await orig<typeof import("@/lib/auth")>()),
  getSessionUser: async () => (signedIn ? { id: OWNER, email: "o@x.io" } : null),
}));

const { DELETE } = await import("@/app/api/sites/route");
const del = (body: object) =>
  DELETE(new NextRequest("http://127.0.0.1/api/sites", { method: "DELETE", body: JSON.stringify(body) }));

describe("DELETE /api/sites", () => {
  beforeEach(() => {
    signedIn = true;
    sites = [
      ["mine", OWNER, "example.com"],
      ["theirs", "00000000-0000-0000-0000-000000000002", "other.com"],
    ];
  });

  it("deletes your site when the typed domain matches (case and https:// ignored)", async () => {
    const res = await del({ id: "mine", confirmDomain: "https://Example.com/" });
    expect(res.status).toBe(200);
    expect(sites.map((s) => s[0])).toEqual(["theirs"]);
  });

  it("keeps the site when the typed domain is wrong", async () => {
    const res = await del({ id: "mine", confirmDomain: "exampel.com" });
    expect(res.status).toBe(400);
    expect(sites).toHaveLength(2);
  });

  it("never deletes another user's site, and says the same as a typo", async () => {
    const res = await del({ id: "theirs", confirmDomain: "other.com" });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/doesn't match one of your sites/);
    expect(sites).toHaveLength(2);
  });

  it("requires a session", async () => {
    signedIn = false;
    expect((await del({ id: "mine", confirmDomain: "example.com" })).status).toBe(401);
    expect(sites).toHaveLength(2);
  });
});
