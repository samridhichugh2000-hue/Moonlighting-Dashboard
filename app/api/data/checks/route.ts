import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toCheck } from "@/lib/db-helpers";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const runId = searchParams.get("runId");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    if (!runId) return NextResponse.json({ error: "runId required" }, { status: 400 });

    let sql = "SELECT * FROM employee_checks WHERE run_id = ?";
    const args: any[] = [runId];

    if (status) {
      sql += " AND status = ?";
      args.push(status);
    }
    if (search) {
      sql += " AND (employee_name LIKE ? OR rms_employee_id LIKE ?)";
      args.push(`%${search}%`, `%${search}%`);
    }

    sql += " ORDER BY employee_name ASC";

    const result = await db.execute({ sql, args });
    return NextResponse.json(result.rows.map(toCheck));
  } catch (err) {
    console.error("[GET /api/data/checks]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// Upsert a check (used when starting a run)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      runId, rmsEmployeeId, employeeName, department, linkedInUrl, status,
      employerCorrect, promotionFound, jobSeekingFound,
      violationType, violationDetails,
    } = body;

    const now = Date.now();
    const terminalStatuses = ["CLEAR", "VIOLATION", "SKIPPED", "FAILED"];
    const checkedAt = terminalStatuses.includes(status) ? now : null;

    // Check if exists
    const existing = await db.execute({
      sql: "SELECT id FROM employee_checks WHERE run_id = ? AND rms_employee_id = ?",
      args: [runId, rmsEmployeeId],
    });

    if (existing.rows.length > 0) {
      const id = existing.rows[0].id as string;
      await db.execute({
        sql: `UPDATE employee_checks SET
          status = ?, employer_correct = ?, promotion_found = ?, job_seeking_found = ?,
          violation_type = ?, violation_details = ?, checked_at = COALESCE(?, checked_at)
        WHERE id = ?`,
        args: [
          status,
          employerCorrect != null ? (employerCorrect ? 1 : 0) : null,
          promotionFound != null ? (promotionFound ? 1 : 0) : null,
          jobSeekingFound != null ? (jobSeekingFound ? 1 : 0) : null,
          violationType ?? null,
          violationDetails ?? null,
          checkedAt,
          id,
        ],
      });
      return NextResponse.json({ id });
    } else {
      const id = crypto.randomUUID();
      await db.execute({
        sql: `INSERT INTO employee_checks
          (id, run_id, rms_employee_id, employee_name, department, linked_in_url, status,
           employer_correct, promotion_found, job_seeking_found, violation_type, violation_details, checked_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          id, runId, rmsEmployeeId, employeeName, department, linkedInUrl ?? null, status,
          employerCorrect != null ? (employerCorrect ? 1 : 0) : null,
          promotionFound != null ? (promotionFound ? 1 : 0) : null,
          jobSeekingFound != null ? (jobSeekingFound ? 1 : 0) : null,
          violationType ?? null,
          violationDetails ?? null,
          checkedAt,
        ],
      });
      return NextResponse.json({ id });
    }
  } catch (err) {
    console.error("[POST /api/data/checks]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
