import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toEmployee } from "@/lib/db-helpers";

export async function POST(req: NextRequest) {
  try {
    // Get active employees
    const empResult = await db.execute({
      sql: "SELECT * FROM employees WHERE is_active = 1 ORDER BY name ASC",
      args: [],
    });
    const employees = empResult.rows.map(toEmployee);
    const total = employees.length;

    if (total === 0) {
      return NextResponse.json(
        { error: "No employees found. Sync employees first." },
        { status: 400 }
      );
    }

    // Check for active run
    const activeResult = await db.execute({
      sql: "SELECT run_id FROM compliance_runs WHERE status IN ('IN_PROGRESS', 'PAUSED') LIMIT 1",
      args: [],
    });
    if (activeResult.rows.length > 0) {
      return NextResponse.json(
        { error: `A run is already in progress: ${activeResult.rows[0].run_id}` },
        { status: 409 }
      );
    }

    // Generate run ID
    const yearResult = await db.execute({
      sql: "SELECT COUNT(*) as count FROM compliance_runs WHERE run_id LIKE ?",
      args: [`RUN-${new Date().getFullYear()}-%`],
    });
    const count = Number(yearResult.rows[0]?.count ?? 0) + 1;
    const runId = `RUN-${new Date().getFullYear()}-${String(count).padStart(3, "0")}`;
    const id = crypto.randomUUID();

    await db.execute({
      sql: `INSERT INTO compliance_runs (id, run_id, triggered_by, triggered_at, status, total_employees, checked_count, violation_count, skipped_count, notes)
            VALUES (?, ?, 'dashboard_user', ?, 'QUEUED', ?, 0, 0, 0, 'Triggered from dashboard')`,
      args: [id, runId, Date.now(), total],
    });

    // Seed QUEUED checks for all employees
    for (const emp of employees) {
      await db.execute({
        sql: `INSERT INTO employee_checks (id, run_id, rms_employee_id, employee_name, department, linked_in_url, status)
              VALUES (?, ?, ?, ?, ?, ?, 'QUEUED')`,
        args: [
          crypto.randomUUID(), id,
          emp.rmsEmployeeId, emp.name, emp.department, emp.linkedInUrl ?? null,
        ],
      });
    }

    return NextResponse.json({ id, runId, totalEmployees: total });
  } catch (err) {
    console.error("[POST /api/runs]", err);
    return NextResponse.json({ error: "Failed to start run" }, { status: 500 });
  }
}
