export interface CSVCheck {
  employeeName: string;
  employeeId: string;
  department: string;
  linkedInUrl?: string;
  employerCorrect?: boolean;
  promotionFound?: boolean;
  jobSeekingFound?: boolean;
  status: string;
  violationType?: string;
  violationDetails?: string;
  checkedAt?: number;
}

function escapeCsv(value: string | undefined | null): string {
  if (value === undefined || value === null) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function boolToStr(val: boolean | undefined): string {
  if (val === undefined) return "N/A";
  return val ? "Yes" : "No";
}

export function generateCSV(
  runLabel: string,
  checks: CSVCheck[],
  metadata: {
    triggeredAt: number;
    totalEmployees: number;
    checkedCount: number;
    violationCount: number;
    skippedCount: number;
  }
): string {
  const lines: string[] = [];

  // Report header
  lines.push(`LinkedIn Compliance Report — ${runLabel}`);
  lines.push(`Generated: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`);
  lines.push(`Run Date: ${new Date(metadata.triggeredAt).toLocaleDateString("en-IN")}`);
  lines.push(`Total: ${metadata.totalEmployees} | Checked: ${metadata.checkedCount} | Violations: ${metadata.violationCount} | Skipped: ${metadata.skippedCount}`);
  lines.push("");

  // Column headers
  lines.push([
    "Employee ID",
    "Employee Name",
    "Department",
    "LinkedIn URL",
    "LinkedIn Found",
    "Employer Correct",
    "Promotion Found",
    "Job Seeking Found",
    "Status",
    "Violation Type",
    "Remarks",
    "Checked At",
  ].map(escapeCsv).join(","));

  // Data rows
  for (const c of checks) {
    lines.push([
      c.employeeId,
      c.employeeName,
      c.department,
      c.linkedInUrl ?? "",
      c.linkedInUrl ? "Yes" : "No",
      boolToStr(c.employerCorrect),
      boolToStr(c.promotionFound),
      boolToStr(c.jobSeekingFound),
      c.status,
      c.violationType ?? "",
      c.violationDetails ?? "",
      c.checkedAt ? new Date(c.checkedAt).toLocaleString("en-IN") : "",
    ].map(escapeCsv).join(","));
  }

  return lines.join("\n");
}

export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
