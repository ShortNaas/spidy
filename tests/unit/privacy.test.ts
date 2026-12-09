import { describe, it, expect } from "vitest";
import { getVisitorHash } from "@/lib/hash";
import { isBot } from "@/lib/bots";
import { cleanPath, cleanReferrer } from "@/lib/validate";

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15";

describe("visitor hash", () => {
  it("is stable within a UTC day and rotates at midnight UTC", () => {
    const morning = getVisitorHash("203.0.113.7", UA, new Date("2026-03-01T00:00:01Z"), "s");
    const night = getVisitorHash("203.0.113.7", UA, new Date("2026-03-01T23:59:59Z"), "s");
    const nextDay = getVisitorHash("203.0.113.7", UA, new Date("2026-03-02T00:00:01Z"), "s");
    expect(night).toBe(morning);
    expect(nextDay).not.toBe(morning);
  });

  it("depends on the salt and never contains the IP", () => {
    const a = getVisitorHash("203.0.113.7", UA, new Date("2026-03-01T12:00:00Z"), "salt-a");
    const b = getVisitorHash("203.0.113.7", UA, new Date("2026-03-01T12:00:00Z"), "salt-b");
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[0-9a-f]{16}$/);
  });
});

describe("bot filter", () => {
  it.each(["", "Googlebot/2.1", "curl/8.4.0", "HeadlessChrome/120", "python-requests/2.31"])(
    "rejects %j",
    (ua) => expect(isBot(ua)).toBe(true)
  );
  it("accepts a real browser", () => expect(isBot(UA)).toBe(false));
});

describe("URL cleaning (hard constraint 3)", () => {
  it("strips query strings and fragments from paths", () => {
    expect(cleanPath("/pricing?utm_source=x&email=a@b.c#plans")).toBe("/pricing");
    expect(cleanPath("blog/")).toBe("/blog");
    expect(cleanPath("")).toBe("/");
  });

  it("keeps only the referrer hostname", () => {
    expect(cleanReferrer("https://News.ycombinator.com/item?id=1#c")).toBe("news.ycombinator.com");
    expect(cleanReferrer("example.org/path?q=1")).toBe("example.org");
    expect(cleanReferrer(null)).toBe("");
  });
});
