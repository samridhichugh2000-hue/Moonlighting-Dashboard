import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const BASE_URL = process.env.KOENIG_API_BASE_URL!;
const USERNAME = process.env.KOENIG_API_USERNAME!;
const PASSWORD = process.env.KOENIG_API_PASSWORD!;
const ROLE = process.env.KOENIG_API_ROLE!;
const API_KEY = process.env.KOENIG_API_KEY!;

async function getToken(): Promise<{ accessToken: string; deviceToken: string }> {
  const res = await fetch(`${BASE_URL}/api/Kites/Operator/GetToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userName: USERNAME, userPassword: PASSWORD, userRole: ROLE }),
  });
  const data = await res.json();
  if (data.statuscode !== 200) throw new Error(`GetToken failed: ${data.message}`);
  return { accessToken: data.content.accessToken, deviceToken: data.content.deviceToken };
}

async function fetchEmployees(accessToken: string, deviceToken: string): Promise<any[]> {
  const url = `${BASE_URL}/api/Kites/Operator/common?apikey=${API_KEY}&accessToken=${encodeURIComponent(accessToken)}&deviceToken=${encodeURIComponent(deviceToken)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ TrainerType: "k" }),
  });
  const data = await res.json();
  if (data.statuscode !== 200) throw new Error(`Fetch employees failed: ${data.message}`);
  return typeof data.content === "string" ? JSON.parse(data.content) : data.content;
}

// Extracts monthly utilization keys (e.g. "Mar 2026": 63.64) from employee record
function extractUtilization(emp: Record<string, any>): Record<string, number> {
  const util: Record<string, number> = {};
  const KNOWN_KEYS = new Set([
    "EmpCode","FullName","DateOfJoining","OffEmail","PerEmail","perPhone",
    "ReportingManagerEmpCode","ReportingManagerName","ManagerEmailId",
    "PIPStartDate","PIPEndDate","PIPIsActive",
  ]);
  for (const [k, v] of Object.entries(emp)) {
    if (!KNOWN_KEYS.has(k) && typeof v === "number") {
      util[k] = v;
    }
  }
  return util;
}

export async function POST() {
  try {
    const { accessToken, deviceToken } = await getToken();
    const employees = await fetchEmployees(accessToken, deviceToken);

    const syncedAt = Date.now();
    let synced = 0;

    for (const emp of employees) {
      const rmsEmployeeId = String(emp.EmpCode);
      const name = emp.FullName ?? "";
      const email = emp.OffEmail ?? "";
      const perEmail = emp.PerEmail ?? null;
      const phone = emp.perPhone ?? null;
      const reportingManager = emp.ReportingManagerName ?? null;
      const managerEmail = emp.ManagerEmailId ?? null;
      const dateOfJoining = emp.DateOfJoining ?? null;
      const pipStartDate = emp.PIPStartDate ?? null;
      const pipEndDate = emp.PIPEndDate ?? null;
      const pipIsActive = emp.PIPIsActive ?? null;
      const utilization = JSON.stringify(extractUtilization(emp));

      // Derive pip_is_active status as linkedin_status equivalent for display
      const linkedInStatus = pipIsActive === "Yes" ? "PIP_ACTIVE" : "CLEAR";

      const existing = await db.execute({
        sql: "SELECT id FROM employees WHERE rms_employee_id = ?",
        args: [rmsEmployeeId],
      });

      if (existing.rows.length > 0) {
        await db.execute({
          sql: `UPDATE employees SET
            name=?, email=?, per_email=?, phone=?, reporting_manager=?, manager_email=?,
            date_of_joining=?, pip_start_date=?, pip_end_date=?, pip_is_active=?,
            utilization_data=?, linkedin_status=?, synced_at=?
          WHERE rms_employee_id=?`,
          args: [name, email, perEmail, phone, reportingManager, managerEmail,
                 dateOfJoining, pipStartDate, pipEndDate, pipIsActive,
                 utilization, linkedInStatus, syncedAt, rmsEmployeeId],
        });
      } else {
        await db.execute({
          sql: `INSERT INTO employees
            (id, rms_employee_id, name, email, per_email, phone, reporting_manager, manager_email,
             date_of_joining, pip_start_date, pip_end_date, pip_is_active, utilization_data,
             department, designation, linkedin_status, synced_at, is_active)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`,
          args: [
            crypto.randomUUID(), rmsEmployeeId, name, email, perEmail, phone,
            reportingManager, managerEmail, dateOfJoining, pipStartDate, pipEndDate,
            pipIsActive, utilization,
            "Trainer", "Trainer", linkedInStatus, syncedAt,
          ],
        });
      }
      synced++;
    }

    return NextResponse.json({ synced, source: "koenig-api" });
  } catch (err) {
    console.error("[POST /api/sync]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
