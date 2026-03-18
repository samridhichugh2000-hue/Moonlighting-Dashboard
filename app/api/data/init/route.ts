import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST() {
  try {
    await db.execute(`CREATE TABLE IF NOT EXISTS compliance_runs (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL UNIQUE,
      triggered_by TEXT NOT NULL,
      triggered_at INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'QUEUED',
      total_employees INTEGER NOT NULL DEFAULT 0,
      checked_count INTEGER NOT NULL DEFAULT 0,
      violation_count INTEGER NOT NULL DEFAULT 0,
      skipped_count INTEGER NOT NULL DEFAULT 0,
      completed_at INTEGER,
      duration_ms INTEGER,
      notes TEXT
    )`);

    await db.execute(`CREATE TABLE IF NOT EXISTS employee_checks (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL,
      rms_employee_id TEXT NOT NULL,
      employee_name TEXT NOT NULL,
      department TEXT NOT NULL,
      linked_in_url TEXT,
      status TEXT NOT NULL DEFAULT 'QUEUED',
      employer_correct INTEGER,
      promotion_found INTEGER,
      job_seeking_found INTEGER,
      violation_type TEXT,
      violation_details TEXT,
      resolved_by TEXT,
      resolved_at INTEGER,
      resolution TEXT,
      resolution_note TEXT,
      checked_at INTEGER,
      raw_linkedin_data TEXT
    )`);

    await db.execute(`CREATE TABLE IF NOT EXISTS employees (
      id TEXT PRIMARY KEY,
      rms_employee_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      department TEXT NOT NULL,
      designation TEXT NOT NULL,
      linked_in_url TEXT,
      linkedin_status TEXT NOT NULL DEFAULT 'MISSING',
      last_checked_at INTEGER,
      last_check_result TEXT,
      synced_at INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    )`);

    await db.execute(`CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      rms_base_url TEXT,
      rms_auth_method TEXT DEFAULT 'none',
      rms_api_token TEXT,
      check_employer INTEGER NOT NULL DEFAULT 1,
      check_promotion INTEGER NOT NULL DEFAULT 1,
      check_job_seeking INTEGER NOT NULL DEFAULT 1,
      promotion_keywords TEXT NOT NULL DEFAULT '[]',
      job_seeking_keywords TEXT NOT NULL DEFAULT '[]',
      email_recipients TEXT NOT NULL DEFAULT '[]',
      email_on_violation INTEGER NOT NULL DEFAULT 1,
      email_final_report INTEGER NOT NULL DEFAULT 1,
      schedule_enabled INTEGER NOT NULL DEFAULT 0,
      schedule_cron TEXT NOT NULL DEFAULT '0 9 1 * *',
      admin_user_ids TEXT NOT NULL DEFAULT '[]',
      updated_at INTEGER NOT NULL,
      updated_by TEXT
    )`);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[POST /api/data/init]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
