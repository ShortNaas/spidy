import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "node:crypto";

// Runs only against a throwaway database (e.g. a Neon test branch); never DATABASE_URL.
const TEST_DB = process.env.DATABASE_URL_TEST;

describe.skipIf(!TEST_DB)("dashboard queries on real-shaped data", () => {
  let sql: typeof import("@/lib/db").sql;
  let q: typeof import("@/lib/queries");

  const siteId = `qtest-${crypto.randomBytes(4).toString("hex")}`;
  const now = new Date();
  const from = new Date(now.getTime() - 101 * 86400000);
  // Seconds apart, so all events share one UTC day unless run at exactly midnight
  const ago = (sec: number) => new Date(now.getTime() - sec * 1000).toISOString();

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB; // lib/db reads it on import
    ({ sql } = await import("@/lib/db"));
    q = await import("@/lib/queries");
    await sql`INSERT INTO sites (id, domain) VALUES (${siteId}, ${`${siteId}.test`})`;
    // Like the real tracker: no session. v1 views 3 pages with no country; v2 and v3 bounce from DE.
    const rows: [string, string, string, string | null][] = [
      ["v1", "/a", "", "t.co"],
      ["v1", "/b", "", null],
      ["v1", "/c", "", null],
      ["v2", "/a", "DE", null],
      ["v3", "/a", "DE", null],
    ];
    for (const [i, [visitor, path, country, referrer]] of rows.entries()) {
      await sql`
        INSERT INTO events (ts, site_id, path, referrer, country, visitor)
        VALUES (${ago(10 - i)}::timestamptz, ${siteId}, ${path}, ${referrer}, ${country}, ${visitor})`;
    }
    // A rolled-up day past raw-event retention: two rows of the same day
    await sql`
      INSERT INTO daily_stats (day, site_id, path, referrer, country, device, views, visitors)
      VALUES (CURRENT_DATE - 100, ${siteId}, '/a', '', 'DE', 'desktop', 2, 1),
             (CURRENT_DATE - 100, ${siteId}, '/b', '', 'DE', 'desktop', 3, 1)`;
  });

  afterAll(async () => {
    await sql`DELETE FROM events WHERE site_id = ${siteId}`;
    await sql`DELETE FROM daily_stats WHERE site_id = ${siteId}`;
    await sql`DELETE FROM sites WHERE id = ${siteId}`;
  });

  it("KPIs: unique visitors, bounce without sessions, top country skips unknown", async () => {
    const { current } = await q.getKpis(siteId, new Date(now.getTime() - 3600000), now);
    expect(current.views).toBe(5);
    expect(current.visitors).toBe(3);
    expect(current.bounceRate).toBe(67); // v2 and v3 of 3
    expect(current.topCountry).toBe("DE"); // "" has more events but is unknown
  });

  it("flows are built from visitors when no session is sent", async () => {
    const { nodes, links } = await q.getSankeyFlows(siteId, from, now);
    const name = (i: number) => nodes[i].name;
    expect(links.some((l) => name(l.source) === "/a" && name(l.target) === "/b")).toBe(true);
    expect(links.some((l) => name(l.source) === "t.co" && name(l.target) === "/a")).toBe(true);
  });

  it("referrers count landings, not every view", async () => {
    // Last hour only: the rolled-up day 100 days back counts page views (5, no referrer) by design
    const refs = await q.getTopReferrers(siteId, new Date(now.getTime() - 3600000), now);
    const visits = Object.fromEntries(refs.map((r) => [r.name, r.views]));
    expect(visits).toEqual({ "t.co": 1, "Direct / None": 2 }); // v1's /b and /c are not Direct
  });

  it("live sparkline has every minute, including empty ones", async () => {
    const { perMinute, totalViews30Min } = await q.getLiveEvents(siteId, 30);
    expect(perMinute).toHaveLength(30);
    expect(totalViews30Min).toBe(5);
  });

  it("daily series counts a multi-page visitor once and reads old days from daily_stats", async () => {
    const series = await q.getTimeseries(siteId, from, now, "day");
    const today = series.at(-1)!;
    expect(today).toMatchObject({ views: 5, visitors: 3 });
    expect(series[0].views).toBe(5); // the rolled-up day 100 days ago
  });
});
