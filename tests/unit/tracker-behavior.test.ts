import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const tracker = readFileSync("public/a.js", "utf8");

/** Runs the served tracker in a fake browser and returns the bodies it beacons. */
function run(referrer: string, dnt = "0") {
  const sent: { referrer: string; path: string }[] = [];
  const location = { pathname: "/", hostname: "shop.example" };
  const history = { pushState: (_s: unknown, _t: string, url: string) => (location.pathname = url) };
  const window = { addEventListener: () => {}, doNotTrack: undefined };
  const navigator = {
    doNotTrack: dnt,
    sendBeacon: (_url: string, body: string) => sent.push(JSON.parse(body)),
  };
  const document = {
    referrer,
    readyState: "complete",
    currentScript: { src: "https://stats.example/s.js", getAttribute: (k: string) => (k === "data-site" ? "abc" : null) },
  };
  runInNewContext(tracker, { window, document, navigator, history, location, URL });
  return { sent, history };
}

describe("tracker behavior", () => {
  it("sends the external referrer on the landing view only", () => {
    const { sent, history } = run("https://t.co/xyz");
    history.pushState(null, "", "/pricing");
    history.pushState(null, "", "/signup");
    expect(sent).toEqual([
      { site_id: "abc", path: "/", referrer: "t.co" },
      { site_id: "abc", path: "/pricing", referrer: "" },
      { site_id: "abc", path: "/signup", referrer: "" },
    ]);
  });

  it("drops its own host as referrer and sends nothing under Do Not Track", () => {
    expect(run("https://shop.example/cart").sent[0].referrer).toBe("");
    expect(run("https://t.co/x", "1").sent).toEqual([]);
  });
});
