"use client";
import { Badge } from "@/components/ui/badge";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "@/components/ui/table";
import { STATUS_COLORS, VIOLATION_TYPE_LABELS, VIOLATION_TYPE_COLORS, cn } from "@/lib/utils";
import { ExternalLink } from "lucide-react";

export interface EmployeeCheckRow {
  id: string;
  rmsEmployeeId: string;
  employeeName: string;
  department: string;
  linkedInUrl?: string;
  status: string;
  employerCorrect?: boolean;
  promotionFound?: boolean;
  jobSeekingFound?: boolean;
  violationType?: string;
  violationDetails?: string;
  resolvedAt?: number;
  checkedAt?: number;
}

interface EmployeeTableProps {
  checks: EmployeeCheckRow[];
  onViolationClick?: (check: EmployeeCheckRow) => void;
}

function CheckCell({ value }: { value: boolean | undefined }) {
  if (value === undefined) return <span className="text-slate-300">—</span>;
  return value ? (
    <span className="text-green-600">✓</span>
  ) : (
    <span className="text-red-500">✗</span>
  );
}

export function EmployeeTable({ checks, onViolationClick }: EmployeeTableProps) {
  if (checks.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <p className="text-sm">No results found</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeader>Employee</TableHeader>
          <TableHeader>LinkedIn</TableHeader>
          <TableHeader className="text-center">Employer ✓</TableHeader>
          <TableHeader className="text-center">Promotion</TableHeader>
          <TableHeader className="text-center">Job Seeking</TableHeader>
          <TableHeader>Status</TableHeader>
          <TableHeader>Violation Type</TableHeader>
        </TableRow>
      </TableHead>
      <TableBody>
        {checks.map((check) => {
          const colors = STATUS_COLORS[check.status] ?? STATUS_COLORS.QUEUED;
          const isViolation = check.status === "VIOLATION";
          return (
            <TableRow
              key={check.id}
              onClick={isViolation && onViolationClick ? () => onViolationClick(check) : undefined}
              className={cn(isViolation && "hover:bg-red-50/50")}
            >
              <TableCell>
                <div>
                  <p className="font-medium text-slate-900">{check.employeeName}</p>
                  <p className="text-xs text-slate-400">{check.department} · {check.rmsEmployeeId}</p>
                </div>
              </TableCell>
              <TableCell>
                {check.linkedInUrl ? (
                  <a
                    href={check.linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 text-xs"
                  >
                    View <ExternalLink size={10} />
                  </a>
                ) : (
                  <span className="text-slate-300 text-xs">—</span>
                )}
              </TableCell>
              <TableCell className="text-center">
                <CheckCell value={check.employerCorrect} />
              </TableCell>
              <TableCell className="text-center">
                {check.promotionFound === undefined ? (
                  <span className="text-slate-300">—</span>
                ) : check.promotionFound ? (
                  <span className="text-orange-500 font-medium">⚠ Yes</span>
                ) : (
                  <span className="text-green-600">✓</span>
                )}
              </TableCell>
              <TableCell className="text-center">
                {check.jobSeekingFound === undefined ? (
                  <span className="text-slate-300">—</span>
                ) : check.jobSeekingFound ? (
                  <span className="text-yellow-600 font-medium">⚠ Yes</span>
                ) : (
                  <span className="text-green-600">✓</span>
                )}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  {check.status === "IN_PROGRESS" && (
                    <span className="inline-flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                  )}
                  <Badge className={cn(colors.bg, colors.text, "border", colors.border)}>
                    {check.status}
                  </Badge>
                </div>
              </TableCell>
              <TableCell>
                {check.violationType ? (
                  <Badge
                    className={cn(
                      VIOLATION_TYPE_COLORS[check.violationType].bg,
                      VIOLATION_TYPE_COLORS[check.violationType].text,
                      "border",
                      VIOLATION_TYPE_COLORS[check.violationType].border
                    )}
                  >
                    {VIOLATION_TYPE_LABELS[check.violationType]}
                  </Badge>
                ) : (
                  <span className="text-slate-300 text-xs">—</span>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
