import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toEmployee } from "@/lib/db-helpers";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department");
    const linkedInStatus = searchParams.get("linkedInStatus");
    const lastResult = searchParams.get("lastResult");
    const search = searchParams.get("search");

    let sql = "SELECT * FROM employees WHERE is_active = 1";
    const args: any[] = [];

    if (department) {
      sql += " AND department = ?";
      args.push(department);
    }
    if (linkedInStatus) {
      sql += " AND linkedin_status = ?";
      args.push(linkedInStatus);
    }
    if (lastResult) {
      sql += " AND last_check_result = ?";
      args.push(lastResult);
    }
    if (search) {
      sql += " AND (name LIKE ? OR email LIKE ? OR rms_employee_id LIKE ?)";
      args.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += " ORDER BY name ASC";

    const result = await db.execute({ sql, args });
    return NextResponse.json(result.rows.map(toEmployee));
  } catch (err) {
    console.error("[GET /api/data/employees]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// Upsert employee
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rmsEmployeeId, name, email, department, designation, linkedInUrl } = body;

    const linkedInStatus = linkedInUrl ? "VALID" : "MISSING";
    const syncedAt = Date.now();

    const existing = await db.execute({
      sql: "SELECT id FROM employees WHERE rms_employee_id = ?",
      args: [rmsEmployeeId],
    });

    if (existing.rows.length > 0) {
      await db.execute({
        sql: `UPDATE employees SET
          name = ?, email = ?, department = ?, designation = ?,
          linked_in_url = ?, linkedin_status = ?, synced_at = ?
        WHERE rms_employee_id = ?`,
        args: [name, email, department, designation, linkedInUrl ?? null, linkedInStatus, syncedAt, rmsEmployeeId],
      });
      return NextResponse.json({ id: existing.rows[0].id as string });
    } else {
      const id = crypto.randomUUID();
      await db.execute({
        sql: `INSERT INTO employees
          (id, rms_employee_id, name, email, department, designation, linked_in_url, linkedin_status, synced_at, is_active)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        args: [id, rmsEmployeeId, name, email, department, designation, linkedInUrl ?? null, linkedInStatus, syncedAt],
      });
      return NextResponse.json({ id });
    }
  } catch (err) {
    console.error("[POST /api/data/employees]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
