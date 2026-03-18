import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const result = await db.execute({
      sql: "SELECT DISTINCT department FROM employees WHERE is_active = 1 ORDER BY department ASC",
      args: [],
    });
    return NextResponse.json(result.rows.map((r) => r.department as string));
  } catch (err) {
    console.error("[GET /api/data/departments]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
