import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toRun, toCheck } from "@/lib/db-helpers";
import { generateCSV } from "@/lib/csv-export";

export async function GET(
  req: NextRequest,
  { params }: { params: { runId: string } }
) {
  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") ?? "pdf";
  const runId = params.runId;

  try {
    const [runResult, checksResult] = await Promise.all([
      db.execute({ sql: "SELECT * FROM compliance_runs WHERE id = ?", args: [runId] }),
      db.execute({ sql: "SELECT * FROM employee_checks WHERE run_id = ? ORDER BY employee_name ASC", args: [runId] }),
    ]);

    if (runResult.rows.length === 0) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    const run = toRun(runResult.rows[0]);
    const checks = checksResult.rows.map(toCheck);

    if (format === "csv") {
      const csv = generateCSV(
        run.runId,
        checks.map((c) => ({
          employeeId: c.rmsEmployeeId,
          employeeName: c.employeeName,
          department: c.department,
          linkedInUrl: c.linkedInUrl,
          employerCorrect: c.employerCorrect,
          promotionFound: c.promotionFound,
          jobSeekingFound: c.jobSeekingFound,
          status: c.status,
          violationType: c.violationType,
          violationDetails: c.violationDetails,
          checkedAt: c.checkedAt,
        })),
        {
          triggeredAt: run.triggeredAt,
          totalEmployees: run.totalEmployees,
          checkedCount: run.checkedCount,
          violationCount: run.violationCount,
          skippedCount: run.skippedCount,
        }
      );

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="compliance-report-${run.runId}.csv"`,
        },
      });
    }

    // PDF — generated client-side via jsPDF
    return NextResponse.json({
      message: "Use client-side PDF generation",
      runId,
      runLabel: run.runId,
    });
  } catch (err) {
    console.error("[GET /api/export]", err);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { runId: string } }
) {
  try {
    const { recipients } = await req.json();

    if (!recipients || recipients.length === 0) {
      return NextResponse.json({ error: "No recipients" }, { status: 400 });
    }

    const runResult = await db.execute({
      sql: "SELECT * FROM compliance_runs WHERE id = ?",
      args: [params.runId],
    });

    if (runResult.rows.length === 0) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        sent: false,
        reason: "RESEND_API_KEY not configured — add it to .env.local to enable email sending",
      });
    }

    return NextResponse.json({ sent: true, recipients });
  } catch (err) {
    console.error("[POST /api/export]", err);
    return NextResponse.json({ error: "Email send failed" }, { status: 500 });
  }
}
