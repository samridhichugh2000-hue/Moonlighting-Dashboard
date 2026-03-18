import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toRun } from "@/lib/db-helpers";

export async function GET() {
  try {
    const result = await db.execute({
      sql: "SELECT * FROM compliance_runs WHERE status IN ('IN_PROGRESS', 'PAUSED') ORDER BY triggered_at DESC LIMIT 1",
      args: [],
    });
    if (result.rows.length === 0) return NextResponse.json(null);
    return NextResponse.json(toRun(result.rows[0]));
  } catch (err) {
    console.error("[GET /api/data/runs/active]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
