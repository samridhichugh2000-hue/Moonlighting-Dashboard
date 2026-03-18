import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Seeds only the settings singleton — no mock employees or runs.
export async function POST() {
  try {
    const now = Date.now();

    const settingsExist = await db.execute({ sql: "SELECT id FROM settings WHERE id = 'singleton'", args: [] });
    if (settingsExist.rows.length === 0) {
      await db.execute({
        sql: `INSERT INTO settings (id, check_employer, check_promotion, check_job_seeking,
              promotion_keywords, job_seeking_keywords, email_recipients,
              email_on_violation, email_final_report, schedule_enabled, schedule_cron,
              admin_user_ids, updated_at)
              VALUES ('singleton', 1, 1, 1, ?, ?, '[]', 1, 1, 0, '0 9 1 * *', '[]', ?)`,
        args: [
          JSON.stringify(["excited to announce", "thrilled to share", "joined", "new role", "new position"]),
          JSON.stringify(["open to work", "looking for opportunities", "actively seeking", "available for", "job search"]),
          now,
        ],
      });
    }

    return NextResponse.json({ success: true, message: "Settings seeded" });
  } catch (err) {
    console.error("[POST /api/data/seed]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
