import { NextRequest, NextResponse } from "next/server";
import { getLiveEvents } from "@/lib/queries";
import { SESSION_COOKIE_NAME, getSessionUser } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function GET(request: NextRequest): Promise<Response> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await getSessionUser(token);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get("siteId");

  if (!siteId) {
    return NextResponse.json({ error: "siteId parameter is required" }, { status: 400 });
  }

  const ownSites = (await sql`
    SELECT id FROM sites WHERE id = ${siteId} AND user_id = ${user.id}::uuid;
  `) as Array<{ id: string }>;

  if (!ownSites || ownSites.length === 0) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const stats = await getLiveEvents(siteId, 30);
  return NextResponse.json(stats);
}
