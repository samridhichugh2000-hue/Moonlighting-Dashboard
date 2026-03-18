import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toCheck } from "@/lib/db-helpers";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const violationType = searchParams.get("violationType");
    const resolved = searchParams.get("resolved");

    let sql = `
      SELECT ec.*, cr.run_id as run_run_id
      FROM employee_checks ec
      LEFT JOIN compliance_runs cr ON ec.run_id = cr.id
      WHERE ec.status = 'VIOLATION'
    `;
    const args: any[] = [];

    if (violationType) {
      sql += " AND ec.violation_type = ?";
      args.push(violationType);
    }
    if (resolved === "true") {
      sql += " AND ec.resolved_at IS NOT NULL";
    } else if (resolved === "false") {
      sql += " AND ec.resolved_at IS NULL";
    }

    sql += " ORDER BY ec.checked_at DESC";

    const result = await db.execute({ sql, args });

    const violations = result.rows.map((row) => ({
      ...toCheck(row),
      run: row.run_run_id != null ? { runId: row.run_run_id as string } : null,
    }));

    return NextResponse.json(violations);
  } catch (err) {
    console.error("[GET /api/data/violations]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
