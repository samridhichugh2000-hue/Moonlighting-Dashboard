import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toRun } from "@/lib/db-helpers";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const result = await db.execute({
      sql: "SELECT * FROM compliance_runs WHERE id = ?",
      args: [params.id],
    });
    if (result.rows.length === 0) return NextResponse.json(null);
    return NextResponse.json(toRun(result.rows[0]));
  } catch (err) {
    console.error("[GET /api/data/runs/[id]]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { status, checkedCount, violationCount, skippedCount } = body;

    const isTerminal = ["COMPLETE", "CANCELLED", "FAILED"].includes(status);
    const completedAt = isTerminal ? Date.now() : null;

    // Get current run to calculate duration
    let durationMs: number | null = null;
    if (isTerminal) {
      const existing = await db.execute({
        sql: "SELECT triggered_at FROM compliance_runs WHERE id = ?",
        args: [params.id],
      });
      if (existing.rows.length > 0) {
        durationMs = Date.now() - Number(existing.rows[0].triggered_at);
      }
    }

    await db.execute({
      sql: `UPDATE compliance_runs SET
        status = ?,
        checked_count = COALESCE(?, checked_count),
        violation_count = COALESCE(?, violation_count),
        skipped_count = COALESCE(?, skipped_count),
        completed_at = COALESCE(?, completed_at),
        duration_ms = COALESCE(?, duration_ms)
      WHERE id = ?`,
      args: [
        status,
        checkedCount ?? null,
        violationCount ?? null,
        skippedCount ?? null,
        completedAt,
        durationMs,
        params.id,
      ],
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[PATCH /api/data/runs/[id]]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
