import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { format } from "date-fns";

export async function GET() {
  try {
    const currentMonthKey = format(new Date(), "MMM yyyy");

    const [
      empResult,
      activePipResult,
      totalRunsResult,
      totalViolationsResult,
      linkedInClearResult,
      runsChartResult,
    ] = await Promise.all([
      db.execute({ sql: "SELECT COUNT(*) as count FROM employees WHERE is_active = 1", args: [] }),
      db.execute({ sql: "SELECT COUNT(*) as count FROM employees WHERE pip_is_active = 'Yes' AND is_active = 1", args: [] }),
      db.execute({ sql: "SELECT COUNT(*) as count FROM compliance_runs", args: [] }),
      db.execute({ sql: "SELECT COUNT(*) as count FROM employee_checks WHERE status = 'VIOLATION'", args: [] }),
      db.execute({ sql: "SELECT COUNT(*) as count FROM employee_checks WHERE status = 'CLEAR'", args: [] }),
      db.execute({
        sql: "SELECT run_id, triggered_at, violation_count, checked_count, status FROM compliance_runs ORDER BY triggered_at ASC",
        args: [],
      }),
    ]);

    const totalEmployees = Number(empResult.rows[0]?.count ?? 0);
    const activePip = Number(activePipResult.rows[0]?.count ?? 0);
    const totalRuns = Number(totalRunsResult.rows[0]?.count ?? 0);
    const totalViolations = Number(totalViolationsResult.rows[0]?.count ?? 0);
    const linkedInClear = Number(linkedInClearResult.rows[0]?.count ?? 0);

    // Chart data: runs over time
    const runsChart = runsChartResult.rows.map((r) => ({
      label: r.run_id as string,
      violations: Number(r.violation_count ?? 0),
      checked: Number(r.checked_count ?? 0),
      date: r.triggered_at ? format(new Date(Number(r.triggered_at)), "dd MMM yy") : "",
    }));

    return NextResponse.json({
      totalEmployees,
      activePip,
      totalRuns,
      totalViolations,
      linkedInClear,
      currentMonthKey,
      runsChart,
    });
  } catch (err) {
    console.error("[GET /api/data/stats]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
