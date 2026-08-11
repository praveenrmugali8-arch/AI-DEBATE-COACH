import { db, isDbConfigured } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  // The app is client-side rendered (localStorage-backed), so a database is
  // optional. Report status accordingly so Vercel health checks always pass.
  if (!isDbConfigured()) {
    return Response.json({
      ok: true,
      database: "not-configured",
      note: "Running standalone with client-side localStorage persistence.",
    });
  }

  try {
    await db!.execute(sql`select 1`);
    return Response.json({ ok: true, database: "connected" });
  } catch {
    return Response.json({ ok: false, database: "error" }, { status: 500 });
  }
}
