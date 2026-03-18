"use node";
import { action } from "../_generated/server";
import { v } from "convex/values";
import { api } from "../_generated/api";
import { Id } from "../_generated/dataModel";

export const generateReportPDF = action({
  args: {
    runId: v.id("complianceRuns"),
  },
  handler: async (ctx, { runId }): Promise<{ base64: string; filename: string }> => {
    const [run, checks] = await Promise.all([
      ctx.runQuery(api.runs.getRunById, { id: runId }),
      ctx.runQuery(api.employeeChecks.getChecksForRun, { runId }),
    ]);

    if (!run) throw new Error("Run not found");

    // Dynamic import for server-side jsPDF usage
    const { jsPDF } = await import("jspdf");
    // @ts-ignore
    const autoTable = (await import("jspdf-autotable")).default;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, pageWidth, 35, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("LinkedIn Compliance Report", 14, 16);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Koenig Solutions Pvt Ltd — Compliance Monitoring System", 14, 25);
    doc.text(`Generated: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`, 14, 31);

    // Run summary
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Run Summary", 14, 50);

    const clearCount = run.checkedCount - run.violationCount;
    const complianceRate =
      run.checkedCount > 0
        ? Math.round((clearCount / run.checkedCount) * 100)
        : 100;

    autoTable(doc, {
      startY: 55,
      head: [],
      body: [
        ["Run ID", run.runId, "Status", run.status],
        ["Date", new Date(run.triggeredAt).toLocaleDateString("en-IN"), "Duration", run.durationMs ? `${Math.round(run.durationMs / 60000)} min` : "In Progress"],
        ["Total Employees", String(run.totalEmployees), "Compliance Rate", `${complianceRate}%`],
        ["Checked", String(run.checkedCount), "Violations", String(run.violationCount)],
        ["Clear", String(clearCount), "Skipped", String(run.skippedCount)],
      ],
      theme: "grid",
      styles: { fontSize: 9 },
      columnStyles: { 0: { fontStyle: "bold", cellWidth: 45 }, 2: { fontStyle: "bold", cellWidth: 45 } },
    });

    // Employee checks table
    const tableY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Employee Check Results", 14, tableY);

    const tableRows = checks.map((c) => [
      c.employeeName,
      c.linkedInUrl ? "✓" : "✗",
      c.employerCorrect === undefined ? "—" : c.employerCorrect ? "✓" : "✗",
      c.promotionFound === undefined ? "—" : c.promotionFound ? "⚠" : "✓",
      c.jobSeekingFound === undefined ? "—" : c.jobSeekingFound ? "⚠" : "✓",
      c.status,
      c.violationDetails ? c.violationDetails.slice(0, 60) + (c.violationDetails.length > 60 ? "..." : "") : "",
    ]);

    autoTable(doc, {
      startY: tableY + 5,
      head: [["Employee Name", "LinkedIn Found", "Employer Correct", "Promotion Found", "Job Seeking", "Violation", "Remarks"]],
      body: tableRows,
      theme: "striped",
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 8 },
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 22, halign: "center" },
        2: { cellWidth: 25, halign: "center" },
        3: { cellWidth: 25, halign: "center" },
        4: { cellWidth: 22, halign: "center" },
        5: { cellWidth: 20, halign: "center" },
        6: { cellWidth: "auto" },
      },
      didDrawCell: (data: any) => {
        if (data.column.index === 5 && data.section === "body") {
          const status = data.cell.raw as string;
          if (status === "VIOLATION") {
            doc.setTextColor(220, 38, 38);
          } else if (status === "CLEAR") {
            doc.setTextColor(22, 163, 74);
          } else {
            doc.setTextColor(100, 116, 139);
          }
        }
      },
    });

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `Page ${i} of ${pageCount} — Koenig Solutions Compliance Dashboard — Confidential`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 8,
        { align: "center" }
      );
    }

    const pdfBytes = doc.output("arraybuffer");
    const base64 = Buffer.from(pdfBytes).toString("base64");

    return {
      base64,
      filename: `compliance-report-${run.runId}.pdf`,
    };
  },
});
