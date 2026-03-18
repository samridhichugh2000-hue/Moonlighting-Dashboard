import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Adds new PIP columns to employees table (safe to run multiple times)
const NEW_COLUMNS = [
  "ALTER TABLE employees ADD COLUMN date_of_joining TEXT",
  "ALTER TABLE employees ADD COLUMN per_email TEXT",
  "ALTER TABLE employees ADD COLUMN phone TEXT",
  "ALTER TABLE employees ADD COLUMN reporting_manager TEXT",
  "ALTER TABLE employees ADD COLUMN manager_email TEXT",
  "ALTER TABLE employees ADD COLUMN pip_start_date TEXT",
  "ALTER TABLE employees ADD COLUMN pip_end_date TEXT",
  "ALTER TABLE employees ADD COLUMN pip_is_active TEXT",
  "ALTER TABLE employees ADD COLUMN utilization_data TEXT",
];

export async function POST() {
  const results: string[] = [];

  for (const sql of NEW_COLUMNS) {
    try {
      await db.execute(sql);
      results.push(`OK: ${sql}`);
    } catch (err: any) {
      // SQLite throws if column already exists — that's fine
      if (err.message?.includes("duplicate column")) {
        results.push(`SKIP (exists): ${sql}`);
      } else {
        results.push(`ERROR: ${sql} — ${err.message}`);
      }
    }
  }

  return NextResponse.json({ results });
}
