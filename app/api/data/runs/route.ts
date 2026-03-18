import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toRun } from "@/lib/db-helpers";

export async function GET() {
  try {
    const result = await db.execute({
      sql: "SELECT * FROM compliance_runs ORDER BY triggered_at DESC",
      args: [],
    });
    return NextResponse.json(result.rows.map(toRun));
  } catch (err) {
    console.error("[GET /api/data/runs]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
