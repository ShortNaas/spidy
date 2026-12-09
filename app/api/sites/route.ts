import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { uniqueViolation } from "@/lib/db-errors";
import { SESSION_COOKIE_NAME, getSessionUser, SESSION_EXPIRED_MESSAGE } from "@/lib/auth";

const createSiteSchema = z.object({
  domain: z.string().min(1, "Domain is required").max(253),
});

function normalizeDomain(rawDomain: string): string {
  let domain = rawDomain.trim().toLowerCase();
  // Strip protocol
  domain = domain.replace(/^https?:\/\//i, "");
  // Strip path or port
  domain = domain.split("/")[0].split(":")[0];
  // Strip leading/trailing dots or spaces
  domain = domain.replace(/^\.+|\.+$/g, "");
  return domain;
}

export function generateSiteId(): string {
  let id = crypto.randomBytes(5).toString("hex");
  while (id === "demo" || id.startsWith("demo")) {
    id = crypto.randomBytes(5).toString("hex");
  }
  return id;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await getSessionUser(token);

  if (!user) {
    return NextResponse.json({ error: SESSION_EXPIRED_MESSAGE }, { status: 401 });
  }

  const sites = (await sql`
    SELECT id, domain, created_at
    FROM sites
    WHERE user_id = ${user.id}::uuid
    ORDER BY created_at DESC;
  `) as Array<{ id: string; domain: string; created_at: string }>;

  return NextResponse.json({ sites });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await getSessionUser(token);

  if (!user) {
    return NextResponse.json({ error: SESSION_EXPIRED_MESSAGE }, { status: 401 });
  }

  // 1. Cap sites per user (max 10)
  const countRes = (await sql`
    SELECT count(*)::int as count
    FROM sites
    WHERE user_id = ${user.id}::uuid;
  `) as Array<{ count: number }>;

  if ((countRes[0]?.count || 0) >= 10) {
    return NextResponse.json(
      { error: "Maximum site limit of 10 reached" },
      { status: 400 }
    );
  }

  // 2. Parse and validate input
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = createSiteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid domain" },
      { status: 400 }
    );
  }

  const domain = normalizeDomain(parsed.data.domain);
  if (!domain || domain.length < 3 || !domain.includes(".")) {
    return NextResponse.json(
      { error: "Please enter a valid domain (e.g. example.com)" },
      { status: 400 }
    );
  }

  // 3. Create site with public site_id (retries on id clash; the unique index rejects taken domains)
  let attempts = 0;
  while (attempts < 3) {
    attempts++;
    const siteId = generateSiteId();

    try {
      const rows = (await sql`
        INSERT INTO sites (id, domain, user_id)
        VALUES (${siteId}, ${domain}, ${user.id}::uuid)
        RETURNING id, domain, created_at;
      `) as Array<{ id: string; domain: string; created_at: string }>;

      return NextResponse.json({ site: rows[0] }, { status: 201 });
    } catch (err: unknown) {
      const conflict = uniqueViolation(err);
      if (conflict?.includes("sites_pkey")) {
        if (attempts < 3) continue;
      } else if (conflict !== null) {
        return NextResponse.json(
          { error: "A site with this domain already exists" },
          { status: 400 }
        );
      }
      console.error("Failed to create site:", err);
      return NextResponse.json({ error: "Failed to create site" }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Failed to create site" }, { status: 500 });
}

const deleteSiteSchema = z.object({
  id: z.string().min(1).max(64),
  confirmDomain: z.string().min(1, "Type the site's domain to confirm").max(253),
});

/**
 * Deletes one of the signed-in user's sites. Its events and daily_stats go with it
 * (ON DELETE CASCADE, migration 0003). The typed domain guards against a misclick.
 */
export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await getSessionUser(token);
  if (!user) {
    return NextResponse.json({ error: SESSION_EXPIRED_MESSAGE }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = deleteSiteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const { id, confirmDomain } = parsed.data;
  // Ownership is part of the WHERE clause, so another user's site reads as "not found"
  const deleted = (await sql`
    DELETE FROM sites
    WHERE id = ${id}
      AND user_id = ${user.id}::uuid
      AND domain = ${normalizeDomain(confirmDomain)}
    RETURNING id;
  `) as Array<{ id: string }>;

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "That domain doesn't match one of your sites. Check the spelling and try again." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, id: deleted[0].id });
}
