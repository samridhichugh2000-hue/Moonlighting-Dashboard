"use client";
import { useState, useEffect, useCallback } from "react";
import { EmployeeTable, EmployeeCheckRow } from "@/components/dashboard/employee-table";
import { ViolationSidePanel } from "@/components/dashboard/violation-side-panel";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { STATUS_COLORS, formatDate, formatDuration, cn } from "@/lib/utils";
import { Search, ChevronLeft, Download } from "lucide-react";
import Link from "next/link";
import { generateClientPDF } from "@/lib/pdf-generator";
import { generateCSV, downloadCSV } from "@/lib/csv-export";

const FILTER_TABS = ["ALL", "VIOLATION", "CLEAR", "SKIPPED", "IN_PROGRESS", "QUEUED"] as const;

type Run = {
  id: string;
  runId: string;
  triggeredAt: number;
  completedAt?: number;
  durationMs?: number;
  status: string;
  totalEmployees: number;
  checkedCount: number;
  violationCount: number;
  skippedCount: number;
};

export default function RunDetailPage({ params }: { params: { id: string } }) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [selectedViolation, setSelectedViolation] = useState<EmployeeCheckRow | null>(null);
  const [exporting, setExporting] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [checks, setChecks] = useState<EmployeeCheckRow[] | null>(null);

  const loadRun = useCallback(async () => {
    const res = await fetch(`/api/data/runs/${params.id}`);
    if (res.ok) setRun(await res.json());
  }, [params.id]);

  const loadChecks = useCallback(async () => {
    const qs = new URLSearchParams({ runId: params.id });
    if (statusFilter !== "ALL") qs.set("status", statusFilter);
    if (search) qs.set("search", search);
    const res = await fetch(`/api/data/checks?${qs}`);
    if (res.ok) setChecks(await res.json());
  }, [params.id, statusFilter, search]);

  useEffect(() => { loadRun(); }, [loadRun]);
  useEffect(() => { loadChecks(); }, [loadChecks]);

  if (!run) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded-lg" />
        <div className="h-32 bg-slate-200 rounded-xl" />
        <div className="h-96 bg-slate-200 rounded-xl" />
      </div>
    );
  }

  const progress = run.totalEmployees > 0
    ? Math.round((run.checkedCount / run.totalEmployees) * 100)
    : 0;

  const colors = STATUS_COLORS[run.status] ?? STATUS_COLORS.QUEUED;

  const handleExportPDF = async () => {
    if (!checks) return;
    setExporting(true);
    try {
      await generateClientPDF({
        runId: run.id,
        runLabel: run.runId,
        triggeredAt: run.triggeredAt,
        completedAt: run.completedAt,
        durationMs: run.durationMs,
        totalEmployees: run.totalEmployees,
        checkedCount: run.checkedCount,
        violationCount: run.violationCount,
        skippedCount: run.skippedCount,
        checks: checks.map((c) => ({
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
      setExporting(false);
    }
  };

  const handleExportCSV = () => {
    if (!checks) return;
    const csv = generateCSV(
      run.runId,
      checks.map((c) => ({
        employeeId: c.rmsEmployeeId,
        employeeName: c.employeeName,
        department: c.department,
        linkedInUrl: c.linkedInUrl,
        employerCorrect: c.employerCorrect,
        promotionFound: c.promotionFound,
        jobSeekingFound: c.jobSeekingFound,
        status: c.status,
        violationType: c.violationType,
        violationDetails: c.violationDetails,
        checkedAt: c.checkedAt,
      })),
      {
        triggeredAt: run.triggeredAt,
        totalEmployees: run.totalEmployees,
        checkedCount: run.checkedCount,
        violationCount: run.violationCount,
        skippedCount: run.skippedCount,
      }
    );
    downloadCSV(`compliance-report-${run.runId}.csv`, csv);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3">
          <Link href="/dashboard/runs" className="text-slate-400 hover:text-slate-600">
            <ChevronLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 font-mono">{run.runId}</h1>
              <Badge className={cn(colors.bg, colors.text, "border", colors.border)}>
                {run.status}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{formatDate(run.triggeredAt)}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCSV}>
              <Download size={14} /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPDF} loading={exporting}>
              <Download size={14} /> PDF
            </Button>
          </div>
        </div>

        {/* Run summary */}
        <Card>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <div>
              <p className="text-xs text-slate-400">Total</p>
              <p className="text-2xl font-bold text-slate-900">{run.totalEmployees}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Checked</p>
              <p className="text-2xl font-bold text-slate-900">{run.checkedCount}</p>
            </div>
            <div>
              <p className="text-xs text-red-400">Violations</p>
              <p className={`text-2xl font-bold ${run.violationCount > 0 ? "text-red-600" : "text-green-600"}`}>
                {run.violationCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-amber-400">Skipped</p>
              <p className="text-2xl font-bold text-amber-600">{run.skippedCount}</p>
            </div>
          </div>
          <Progress value={progress} showLabel />
          <p className="text-xs text-slate-400 mt-2">
            {progress}% complete
            {run.durationMs && ` · Duration: ${formatDuration(run.durationMs)}`}
          </p>
        </Card>

        {/* Filter + search */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex bg-slate-100 rounded-lg p-1 gap-1 flex-wrap">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                  statusFilter === tab
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex-1 min-w-48 max-w-xs">
            <Input
              placeholder="Search employees…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search size={14} />}
            />
          </div>
        </div>

        {/* Table */}
        <Card padding="none">
          {!checks ? (
            <div className="p-8 space-y-3">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <EmployeeTable
              checks={checks}
              onViolationClick={setSelectedViolation}
            />
          )}
        </Card>
      </div>

      <ViolationSidePanel
        check={selectedViolation}
        onClose={() => { setSelectedViolation(null); loadChecks(); }}
      />
    </>
  );
}
