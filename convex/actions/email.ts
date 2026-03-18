"use node";
import { action } from "../_generated/server";
import { v } from "convex/values";

export const sendViolationAlert = action({
  args: {
    employeeName: v.string(),
    employeeId: v.string(),
    department: v.string(),
    linkedInUrl: v.optional(v.string()),
    violationType: v.string(),
    violationDetails: v.string(),
    runId: v.string(),
    recipients: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      console.log("[email] RESEND_API_KEY not set — skipping email (dev mode)");
      console.log("[email] Would have sent violation alert:", JSON.stringify(args, null, 2));
      return { sent: false, reason: "no_api_key" };
    }

    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);

    const violationTypeLabel: Record<string, string> = {
      WRONG_EMPLOYER: "Wrong Employer Listed",
      PROMOTION_FOUND: "External Promotion Found",
      JOB_SEEKING: "Active Job Seeking Detected",
      MULTIPLE: "Multiple Violations",
    };

    const { data, error } = await resend.emails.send({
      from: "Compliance System <compliance@koenig-solutions.com>",
      to: args.recipients,
      subject: `⚠️ LinkedIn Compliance Violation — ${args.employeeName} [${args.runId}]`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1e3a8a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">LinkedIn Compliance Alert</h2>
            <p style="margin: 4px 0 0; opacity: 0.8;">Koenig Solutions — Compliance Monitoring System</p>
          </div>
          <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 16px; margin-bottom: 20px;">
              <strong style="color: #dc2626;">Violation Detected: ${violationTypeLabel[args.violationType] ?? args.violationType}</strong>
            </div>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px; color: #64748b; width: 40%;">Employee Name</td><td style="padding: 8px; font-weight: 500;">${args.employeeName}</td></tr>
              <tr style="background:#f8fafc"><td style="padding: 8px; color: #64748b;">Employee ID</td><td style="padding: 8px;">${args.employeeId}</td></tr>
              <tr><td style="padding: 8px; color: #64748b;">Department</td><td style="padding: 8px;">${args.department}</td></tr>
              <tr style="background:#f8fafc"><td style="padding: 8px; color: #64748b;">LinkedIn Profile</td><td style="padding: 8px;">${args.linkedInUrl ? `<a href="${args.linkedInUrl}">${args.linkedInUrl}</a>` : "Not provided"}</td></tr>
              <tr><td style="padding: 8px; color: #64748b;">Run ID</td><td style="padding: 8px; font-family: monospace;">${args.runId}</td></tr>
            </table>
            <div style="margin-top: 20px; background: #f8fafc; padding: 16px; border-radius: 6px;">
              <strong style="color: #475569;">Violation Details:</strong>
              <p style="margin: 8px 0 0; color: #334155;">${args.violationDetails}</p>
            </div>
            <p style="margin-top: 24px; color: #64748b; font-size: 14px;">
              Please review and take appropriate action in the
              <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard/violations">Compliance Dashboard</a>.
            </p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("[email] Failed to send violation alert:", error);
      return { sent: false, reason: error.message };
    }

    return { sent: true, messageId: data?.id };
  },
});

export const sendFinalReport = action({
  args: {
    runId: v.string(),
    runLabel: v.string(),
    totalEmployees: v.number(),
    checkedCount: v.number(),
    violationCount: v.number(),
    skippedCount: v.number(),
    durationMs: v.optional(v.number()),
    recipients: v.array(v.string()),
    pdfBase64: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      console.log("[email] RESEND_API_KEY not set — skipping email (dev mode)");
      return { sent: false, reason: "no_api_key" };
    }

    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);

    const clearCount = args.checkedCount - args.violationCount;
    const complianceRate =
      args.checkedCount > 0
        ? Math.round((clearCount / args.checkedCount) * 100)
        : 100;

    const durationStr = args.durationMs
      ? `${Math.round(args.durationMs / 60000)} minutes`
      : "N/A";

    const attachments = args.pdfBase64
      ? [
          {
            filename: `compliance-report-${args.runLabel}.pdf`,
            content: args.pdfBase64,
          },
        ]
      : undefined;

    const { data, error } = await resend.emails.send({
      from: "Compliance System <compliance@koenig-solutions.com>",
      to: args.recipients,
      subject: `LinkedIn Compliance Report — ${args.runLabel} — ${complianceRate}% Compliant`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1e3a8a; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">LinkedIn Compliance Report</h2>
            <p style="margin: 4px 0 0; opacity: 0.8;">Koenig Solutions — ${args.runLabel}</p>
          </div>
          <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">
              <div style="background: #f0f9ff; padding: 16px; border-radius: 8px; text-align: center;">
                <div style="font-size: 28px; font-weight: bold; color: #0369a1;">${complianceRate}%</div>
                <div style="color: #64748b; font-size: 14px;">Compliance Rate</div>
              </div>
              <div style="background: ${args.violationCount > 0 ? "#fef2f2" : "#f0fdf4"}; padding: 16px; border-radius: 8px; text-align: center;">
                <div style="font-size: 28px; font-weight: bold; color: ${args.violationCount > 0 ? "#dc2626" : "#16a34a"};">${args.violationCount}</div>
                <div style="color: #64748b; font-size: 14px;">Violations Found</div>
              </div>
            </div>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr><td style="padding: 10px; color: #64748b; border-bottom: 1px solid #f1f5f9;">Total Employees</td><td style="padding: 10px; font-weight: 500; border-bottom: 1px solid #f1f5f9;">${args.totalEmployees}</td></tr>
              <tr><td style="padding: 10px; color: #64748b; border-bottom: 1px solid #f1f5f9;">Checked</td><td style="padding: 10px; font-weight: 500; border-bottom: 1px solid #f1f5f9;">${args.checkedCount}</td></tr>
              <tr><td style="padding: 10px; color: #64748b; border-bottom: 1px solid #f1f5f9;">Clear</td><td style="padding: 10px; font-weight: 500; color: #16a34a; border-bottom: 1px solid #f1f5f9;">${clearCount}</td></tr>
              <tr><td style="padding: 10px; color: #64748b; border-bottom: 1px solid #f1f5f9;">Violations</td><td style="padding: 10px; font-weight: 500; color: #dc2626; border-bottom: 1px solid #f1f5f9;">${args.violationCount}</td></tr>
              <tr><td style="padding: 10px; color: #64748b;">Skipped</td><td style="padding: 10px; font-weight: 500; color: #d97706;">${args.skippedCount}</td></tr>
            </table>
            <p style="color: #64748b; font-size: 14px;">Run duration: ${durationStr}</p>
            ${args.pdfBase64 ? "<p style='color: #64748b; font-size: 14px;'>Full report attached as PDF.</p>" : ""}
            <p style="margin-top: 24px; color: #64748b; font-size: 14px;">
              View full details in the
              <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard">Compliance Dashboard</a>.
            </p>
          </div>
        </div>
      `,
      attachments,
    });

    if (error) {
      console.error("[email] Failed to send final report:", error);
      return { sent: false, reason: error.message };
    }

    return { sent: true, messageId: data?.id };
  },
});
