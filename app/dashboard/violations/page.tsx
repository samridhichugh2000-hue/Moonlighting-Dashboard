"use client";
import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { ViolationSidePanel } from "@/components/dashboard/violation-side-panel";
import {
  VIOLATION_TYPE_COLORS,
  VIOLATION_TYPE_LABELS,
  RESOLUTION_LABELS,
  formatDate,
  cn,
} from "@/lib/utils";
import { AlertTriangle, ExternalLink, CheckCircle } from "lucide-react";

const VIOLATION_TYPE_OPTS = [
  { value: "", label: "All Types" },
  { value: "WRONG_EMPLOYER", label: "Wrong Employer" },
  { value: "PROMOTION_FOUND", label: "Promotion Found" },
  { value: "JOB_SEEKING", label: "Job Seeking" },
  { value: "MULTIPLE", label: "Multiple" },
];

const RESOLVED_OPTS = [
  { value: "", label: "All" },
  { value: "false", label: "Unresolved" },
  { value: "true", label: "Resolved" },
];

type Violation = {
  id: string;
  rmsEmployeeId: string;
  employeeName: string;
  department: string;
  linkedInUrl?: string;
  violationType?: string;
  violationDetails?: string;
  checkedAt?: number;
  resolvedAt?: number;
  resolution?: string;
  resolutionNote?: string;
  resolvedBy?: string;
  run: { runId: string } | null;
};

export default function ViolationsPage() {
  const [typeFilter, setTypeFilter] = useState("");
  const [resolvedFilter, setResolvedFilter] = useState("");
  const [selectedCheck, setSelectedCheck] = useState<any>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [violations, setViolations] = useState<Violation[] | null>(null);

  const loadViolations = useCallback(async () => {
    const qs = new URLSearchParams();
    if (typeFilter) qs.set("violationType", typeFilter);
    if (resolvedFilter) qs.set("resolved", resolvedFilter);
    const res = await fetch(`/api/data/violations?${qs}`);
    if (res.ok) setViolations(await res.json());
  }, [typeFilter, resolvedFilter]);

  useEffect(() => { loadViolations(); }, [loadViolations]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (!violations) return;
    if (selected.size === violations.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(violations.map((v) => v.id)));
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Violations</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              All detected compliance violations across runs
              {violations && ` · ${violations.length} total`}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-48">
            <Select
              options={VIOLATION_TYPE_OPTS}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              placeholder="All Types"
            />
          </div>
          <div className="w-40">
            <Select
              options={RESOLVED_OPTS}
              value={resolvedFilter}
              onChange={(e) => setResolvedFilter(e.target.value)}
              placeholder="All"
            />
          </div>
          {selected.size > 0 && (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm text-slate-500">{selected.size} selected</span>
              <Button size="sm" variant="secondary">Mark Reviewed</Button>
              <Button size="sm" variant="outline">Export Selected</Button>
            </div>
          )}
        </div>

        {/* Table */}
        <Card padding="none">
          {!violations ? (
            <div className="p-8 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-14 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : violations.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle size={40} className="mx-auto text-green-400 mb-3" />
              <p className="text-sm font-medium text-slate-600">No violations found</p>
              <p className="text-xs text-slate-400 mt-1">All employees are compliant</p>
            </div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader className="w-10">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300"
                      checked={selected.size === violations.length && violations.length > 0}
                      onChange={selectAll}
                    />
                  </TableHeader>
                  <TableHeader>Employee</TableHeader>
                  <TableHeader>Violation Type</TableHeader>
                  <TableHeader>Details</TableHeader>
                  <TableHeader>Run</TableHeader>
                  <TableHeader>Detected</TableHeader>
                  <TableHeader>Resolution</TableHeader>
                  <TableHeader>Actions</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {violations.map((v) => {
                  const colors = VIOLATION_TYPE_COLORS[v.violationType ?? "WRONG_EMPLOYER"];
                  return (
                    <TableRow key={v.id} className={v.resolvedAt ? "opacity-60" : ""}>
                      <TableCell>
                        <input
                          type="checkbox"
                          className="rounded border-slate-300"
                          checked={selected.has(v.id)}
                          onChange={() => toggleSelect(v.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-slate-900">{v.employeeName}</p>
                          <p className="text-xs text-slate-400">{v.department} · {v.rmsEmployeeId}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {v.violationType && (
                          <Badge className={cn(colors.bg, colors.text, "border", colors.border)}>
                            {VIOLATION_TYPE_LABELS[v.violationType]}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {v.violationDetails ?? "—"}
                        </p>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-mono text-slate-500">
                          {v.run?.runId ?? "—"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-xs text-slate-400">
                          {v.checkedAt ? formatDate(v.checkedAt) : "—"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {v.resolvedAt ? (
                          <div className="flex items-center gap-1 text-green-600">
                            <CheckCircle size={12} />
                            <span className="text-xs">{RESOLUTION_LABELS[v.resolution ?? ""] ?? v.resolution}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Pending</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {v.linkedInUrl && (
                            <a
                              href={v.linkedInUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-500 hover:text-blue-600"
                            >
                              <ExternalLink size={14} />
                            </a>
                          )}
                          {!v.resolvedAt && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedCheck(v)}
                            >
                              Resolve
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>

      <ViolationSidePanel
        check={selectedCheck}
        onClose={() => { setSelectedCheck(null); loadViolations(); }}
      />
    </>
  );
}
