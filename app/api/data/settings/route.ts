import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toSettings } from "@/lib/db-helpers";

export async function GET() {
  try {
    const result = await db.execute({
      sql: "SELECT * FROM settings WHERE id = 'singleton' LIMIT 1",
      args: [],
    });
    if (result.rows.length === 0) return NextResponse.json(null);
    return NextResponse.json(toSettings(result.rows[0]));
  } catch (err) {
    console.error("[GET /api/data/settings]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const existing = await db.execute({
      sql: "SELECT id FROM settings WHERE id = 'singleton'",
      args: [],
    });

    const defaultKeywords = {
      promotionKeywords: ["excited to announce", "thrilled to share", "joined", "new role", "new position"],
      jobSeekingKeywords: ["open to work", "looking for opportunities", "actively seeking", "available for", "job search"],
    };

    const promotionKeywords = JSON.stringify(body.promotionKeywords ?? defaultKeywords.promotionKeywords);
    const jobSeekingKeywords = JSON.stringify(body.jobSeekingKeywords ?? defaultKeywords.jobSeekingKeywords);
    const emailRecipients = JSON.stringify(body.emailRecipients ?? []);
    const adminUserIds = JSON.stringify(body.adminUserIds ?? []);

    if (existing.rows.length > 0) {
      await db.execute({
        sql: `UPDATE settings SET
          rms_base_url = ?, rms_auth_method = ?, rms_api_token = ?,
          check_employer = ?, check_promotion = ?, check_job_seeking = ?,
          promotion_keywords = ?, job_seeking_keywords = ?,
          email_recipients = ?, email_on_violation = ?, email_final_report = ?,
          schedule_enabled = ?, schedule_cron = ?,
          admin_user_ids = ?, updated_at = ?, updated_by = ?
        WHERE id = 'singleton'`,
        args: [
          body.rmsBaseUrl ?? null,
          body.rmsAuthMethod ?? "none",
          body.rmsApiToken ?? null,
          body.checkEmployer ? 1 : 0,
          body.checkPromotion ? 1 : 0,
          body.checkJobSeeking ? 1 : 0,
          promotionKeywords,
          jobSeekingKeywords,
          emailRecipients,
          body.emailOnViolation ? 1 : 0,
          body.emailFinalReport ? 1 : 0,
          body.scheduleEnabled ? 1 : 0,
          body.scheduleCron ?? "0 9 1 * *",
          adminUserIds,
          Date.now(),
          body.updatedBy ?? null,
        ],
      });
    } else {
      await db.execute({
        sql: `INSERT INTO settings
          (id, rms_base_url, rms_auth_method, rms_api_token,
           check_employer, check_promotion, check_job_seeking,
           promotion_keywords, job_seeking_keywords,
           email_recipients, email_on_violation, email_final_report,
           schedule_enabled, schedule_cron, admin_user_ids, updated_at, updated_by)
          VALUES ('singleton', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          body.rmsBaseUrl ?? null,
          body.rmsAuthMethod ?? "none",
          body.rmsApiToken ?? null,
          body.checkEmployer ? 1 : 0,
          body.checkPromotion ? 1 : 0,
          body.checkJobSeeking ? 1 : 0,
          promotionKeywords,
          jobSeekingKeywords,
          emailRecipients,
          body.emailOnViolation ? 1 : 0,
          body.emailFinalReport ? 1 : 0,
          body.scheduleEnabled ? 1 : 0,
          body.scheduleCron ?? "0 9 1 * *",
          adminUserIds,
          Date.now(),
          body.updatedBy ?? null,
        ],
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[PUT /api/data/settings]", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
