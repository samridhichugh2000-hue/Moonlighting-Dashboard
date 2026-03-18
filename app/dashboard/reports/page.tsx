"use client";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "@/components/ui/table";
import { STATUS_COLORS, formatDate, formatDuration, cn } from "@/lib/utils";
import { generateClientPDF } from "@/lib/pdf-generator";
import { generateCSV, downloadCSV } from "@/lib/csv-export";
import { FileDown, Mail, Send } from "lucide-react";

type Run = {
  id: string;
  runId: string;
  triggeredAt: number;
  status: string;
  totalEmployees: number;
  checkedCount: number;
  violationCount: number;
  durationMs?: number;
};

export default function ReportsPage() {
  const [runs, setRuns] = useState<Run[] | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [emailRecipients, setEmailRecipients] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    fetch("/api/data/runs").then((r) => r.json()).then(setRuns);
  }, []);

  const completedRuns = runs?.filter((r) => r.status === "COMPLETE") ?? [];

  const handleExportPDF = async (run: Run) => {
    setExportingId(run.id);
    try {
      const checksRes = await fetch(`/api/data/checks?runId=${run.id}`);
      const checks = checksRes.ok ? await checksRes.json() : [];
      await generateClientPDF({
        runId: run.id,
        runLabel: run.runId,
        triggeredAt: run.triggeredAt,
        durationMs: run.durationMs,
        totalEmployees: run.totalEmployees,
        checkedCount: run.checkedCount,
        violationCount: run.violationCount,
        skippedCount: 0,
        checks: checks.map((c: any) => ({
          employeeName: c.employeeName,
          linkedInUrl: c.linkedInUrl,
          employerCorrect: c.employerCorrect,
          promotionFound: c.promotionFound,
          jobSeekingFound: c.jobSeekingFound,
          status: c.status,
          violationDetails: c.violationDetails,
          department: c.department,
        })),
      });
    } finally {
      setExportingId(null);
    }
  };

  const handleExportCSV = async (run: Run) => {
    setExportingId(run.id + "-csv");
    try {
      const response = await fetch(`/api/export/${run.id}?format=csv`);
      if (!response.ok) throw new Error("Export failed");
      const text = await response.text();
      downloadCSV(`compliance-report-${run.runId}.csv`, text);
    } finally {
      setExportingId(null);
    }
  };

  const handleSendEmail = async (runId: string) => {
    if (!emailRecipients.trim()) {
      alert("Please enter at least one email recipient");
      return;
    }
    setSendingEmail(true);
    try {
      const recipients = emailRecipients.split(",").map((e) => e.trim()).filter(Boolean);
      const response = await fetch(`/api/export/${runId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipients }),
      });
      if (!response.ok) throw new Error("Email send failed");
      const data = await response.json();
      if (data.sent) {
        alert("Report sent successfully!");
      } else {
        alert(`Note: ${data.reason ?? "Email sending failed (check RESEND_API_KEY)"}`);
      }
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="text-sm text-slate-500 mt-0.5">Generate and export compliance reports</p>
      </div>

      {/* Email delivery */}
      <Card>
        <CardHeader>
          <CardTitle>Email Delivery</CardTitle>
          <Mail size={18} className="text-slate-400" />
        </CardHeader>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Input
              label="Recipients (comma-separated)"
              placeholder="hr@company.com, compliance@company.com"
              value={emailRecipients}
              onChange={(e) => setEmailRecipients(e.target.value)}
            />
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          Add recipients above, then click Send for any completed run below.
        </p>
      </Card>

      {/* Runs table */}
      <Card padding="none">
        <CardHeader className="px-6 pt-6 pb-4">
          <CardTitle>Completed Runs</CardTitle>
          <Badge className="bg-slate-100 text-slate-600">{completedRuns.length}</Badge>
        </CardHeader>
        {!runs ? (
          <div className="p-8 space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : completedRuns.length === 0 ? (
          <div className="p-10 text-center">
            <FileDown size={32} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm text-slate-500">No completed runs yet</p>
          </div>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Run ID</TableHeader>
                <TableHeader>Date</TableHeader>
                <TableHeader className="text-right">Employees</TableHeader>
                <TableHeader className="text-right">Violations</TableHeader>
                <TableHeader>Duration</TableHeader>
                <TableHeader>Compliance</TableHeader>
                <TableHeader>Export</TableHeader>
                <TableHeader>Email</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {completedRuns.map((run) => {
                const clearCount = run.checkedCount - run.violationCount;
                const rate = run.checkedCount > 0
                  ? Math.round((clearCount / run.checkedCount) * 100)
                  : 100;
                return (
                  <TableRow key={run.id}>
                    <TableCell>
                      <span className="font-mono text-sm font-medium">{run.runId}</span>
                    </TableCell>
                    <TableCell className="text-sm">{formatDate(run.triggeredAt)}</TableCell>
                    <TableCell className="text-right">{run.totalEmployees}</TableCell>
                    <TableCell className="text-right">
                      <span className={run.violationCount > 0 ? "text-red-600 font-medium" : "text-green-600"}>
                        {run.violationCount}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {run.durationMs ? formatDuration(run.durationMs) : "—"}
                    </TableCell>
                    <TableCell>
                      <span className={`text-sm font-medium ${rate >= 90 ? "text-green-600" : "text-amber-600"}`}>
                        {rate}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleExportPDF(run)}
                          loading={exportingId === run.id}
                        >
                          PDF
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleExportCSV(run)}
                          loading={exportingId === run.id + "-csv"}
                        >
                          CSV
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSendEmail(run.id)}
                        loading={sendingEmail}
                        disabled={!emailRecipients.trim()}
                      >
                        <Send size={13} /> Send
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
