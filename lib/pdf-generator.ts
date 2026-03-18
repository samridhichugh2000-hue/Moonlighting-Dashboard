// Client-side PDF generation using jsPDF
// For server-side generation (email attachments), see convex/actions/reports.ts

export interface ReportCheck {
  employeeName: string;
  linkedInUrl?: string;
  employerCorrect?: boolean;
  promotionFound?: boolean;
  jobSeekingFound?: boolean;
  status: string;
  violationDetails?: string;
  department?: string;
}

export interface ReportData {
  runId: string;
  runLabel: string;
  triggeredAt: number;
  completedAt?: number;
  durationMs?: number;
  totalEmployees: number;
  checkedCount: number;
  violationCount: number;
  skippedCount: number;
  checks: ReportCheck[];
}

export async function generateClientPDF(data: ReportData): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header band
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

  // Summary
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Run Summary", 14, 50);

  const clearCount = data.checkedCount - data.violationCount;
  const complianceRate = data.checkedCount > 0
    ? Math.round((clearCount / data.checkedCount) * 100)
    : 100;

  autoTable(doc, {
    startY: 55,
    head: [],
    body: [
      ["Run ID", data.runLabel, "Status", "COMPLETE"],
      ["Date", new Date(data.triggeredAt).toLocaleDateString("en-IN"), "Duration", data.durationMs ? `${Math.round(data.durationMs / 60000)} min` : "N/A"],
      ["Total Employees", String(data.totalEmployees), "Compliance Rate", `${complianceRate}%`],
      ["Checked", String(data.checkedCount), "Violations", String(data.violationCount)],
      ["Clear", String(clearCount), "Skipped", String(data.skippedCount)],
    ],
    theme: "grid",
    styles: { fontSize: 9 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 45 }, 2: { fontStyle: "bold", cellWidth: 45 } },
  });

  const tableY = (doc as any).lastAutoTable.finalY + 15;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Employee Check Results", 14, tableY);

  const rows = data.checks.map((c) => [
    c.employeeName,
    c.linkedInUrl ? "Yes" : "No",
    c.employerCorrect === undefined ? "—" : c.employerCorrect ? "Yes" : "No",
    c.promotionFound === undefined ? "—" : c.promotionFound ? "YES ⚠" : "No",
    c.jobSeekingFound === undefined ? "—" : c.jobSeekingFound ? "YES ⚠" : "No",
    c.status === "VIOLATION" ? "VIOLATION" : c.status === "SKIPPED" ? "SKIPPED" : "CLEAR",
    c.violationDetails
      ? c.violationDetails.slice(0, 60) + (c.violationDetails.length > 60 ? "..." : "")
      : "",
  ]);

  autoTable(doc, {
    startY: tableY + 5,
    head: [["Employee Name", "LinkedIn Found", "Employer Correct", "Promotion Found", "Job Seeking", "Violation", "Remarks"]],
    body: rows,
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
    },
  });

  // Page footers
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

  doc.save(`compliance-report-${data.runLabel}.pdf`);
}
