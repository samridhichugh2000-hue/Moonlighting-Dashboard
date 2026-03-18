"use client";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { STATUS_COLORS, formatDate, formatDuration, cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";

type Run = {
  id: string;
  runId: string;
  triggeredBy: string;
  triggeredAt: number;
  status: string;
  totalEmployees: number;
  checkedCount: number;
  violationCount: number;
  skippedCount: number;
  durationMs?: number;
};

export default function RunsPage() {
  const [runs, setRuns] = useState<Run[] | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/data/runs")
      .then((r) => r.json())
      .then(setRuns);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Compliance Runs</h1>
        <p className="text-sm text-slate-500 mt-0.5">All historical and active compliance check runs</p>
      </div>

      <Card padding="none">
        {!runs ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : runs.length === 0 ? (
          <div className="p-12 text-center">
            <Play size={32} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-medium text-slate-500">No compliance runs yet</p>
            <p className="text-xs text-slate-400 mt-1">Start a new run from the Overview page</p>
          </div>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Run ID</TableHeader>
                <TableHeader>Date</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader className="text-right">Total</TableHeader>
                <TableHeader className="text-right">Checked</TableHeader>
                <TableHeader className="text-right">Violations</TableHeader>
                <TableHeader className="text-right">Skipped</TableHeader>
                <TableHeader>Duration</TableHeader>
                <TableHeader>Triggered By</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {runs.map((run) => {
                const colors = STATUS_COLORS[run.status] ?? STATUS_COLORS.QUEUED;
                return (
                  <TableRow
                    key={run.id}
                    onClick={() => router.push(`/dashboard/runs/${run.id}`)}
                    className="hover:bg-slate-50"
                  >
                    <TableCell>
                      <span className="font-mono text-sm font-medium text-slate-900">
                        {run.runId}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{formatDate(run.triggeredAt)}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {run.status === "IN_PROGRESS" && (
                          <span className="inline-flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                        )}
                        <Badge className={cn(colors.bg, colors.text, "border", colors.border)}>
                          {run.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">{run.totalEmployees}</TableCell>
                    <TableCell className="text-right">{run.checkedCount}</TableCell>
                    <TableCell className="text-right">
                      <span className={run.violationCount > 0 ? "text-red-600 font-medium" : "text-green-600"}>
                        {run.violationCount}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={run.skippedCount > 0 ? "text-amber-600" : "text-slate-400"}>
                        {run.skippedCount}
                      </span>
                    </TableCell>
                    <TableCell>
                      {run.durationMs ? formatDuration(run.durationMs) : run.status === "IN_PROGRESS" ? "Running…" : "—"}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-slate-400 capitalize">{run.triggeredBy}</span>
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
