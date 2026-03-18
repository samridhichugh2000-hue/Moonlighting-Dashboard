"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { PIP_STATUS_COLORS, utilizationBg, formatDate, cn } from "@/lib/utils";
import { Search, RefreshCw, TrendingUp, Linkedin, Clock, ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { format, parse, isValid } from "date-fns";

const PIP_STATUS_OPTS = [
  { value: "", label: "All PIP Status" },
  { value: "PIP_ACTIVE", label: "Active PIP" },
  { value: "CLEAR", label: "Not on PIP" },
];

const LINKEDIN_OPTS = [
  { value: "", label: "All LinkedIn Status" },
  { value: "with", label: "With LinkedIn ID" },
  { value: "without", label: "Without LinkedIn ID" },
];

type Employee = {
  id: string;
  rmsEmployeeId: string;
  name: string;
  email: string;
  perEmail?: string;
  phone?: string;
  dateOfJoining?: string;
  reportingManager?: string;
  managerEmail?: string;
  pipStartDate?: string;
  pipEndDate?: string;
  pipIsActive?: string;
  utilizationData?: Record<string, number>;
  linkedInUrl?: string;
  linkedInStatus: string;
  syncedAt: number;
};

type SortCol =
  | "id" | "name" | "dateOfJoining" | "reportingManager"
  | "pipStatus" | "linkedin" | "curMonth" | "prevMonth" | "trend";
type SortDir = "asc" | "desc";

function getCurrentMonthKey() { return format(new Date(), "MMM yyyy"); }
function getPrevMonthKey() {
  const d = new Date(); d.setMonth(d.getMonth() - 1); return format(d, "MMM yyyy");
}

function parseDateStr(s: string | undefined): number {
  if (!s) return 0;
  const d = parse(s, "d MMM yyyy", new Date());
  return isValid(d) ? d.getTime() : 0;
}

function trendAvgOf(emp: Employee, curMonth: string): number | undefined {
  if (!emp.utilizationData) return undefined;
  const keys = Object.keys(emp.utilizationData).slice(0, 3);
  const vals = keys.map((k) => emp.utilizationData![k]).filter((v) => v !== undefined);
  return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : undefined;
}

function UtilBadge({ value }: { value: number | undefined }) {
  if (value === undefined) return <span className="text-slate-300 text-xs">—</span>;
  return (
    <span className={cn("text-xs font-semibold px-1.5 py-0.5 rounded border", utilizationBg(value))}>
      {value.toFixed(0)}%
    </span>
  );
}

function SortableHeader({
  col, label, sortCol, sortDir, onSort, className, children,
}: {
  col: SortCol;
  label?: string;
  sortCol: SortCol | null;
  sortDir: SortDir;
  onSort: (col: SortCol) => void;
  className?: string;
  children?: React.ReactNode;
}) {
  const active = sortCol === col;
  return (
    <TableHeader
      className={cn("cursor-pointer select-none whitespace-nowrap", className)}
      onClick={() => onSort(col)}
    >
      <span className="inline-flex items-center gap-1">
        {children ?? label}
        {active ? (
          sortDir === "asc" ? <ChevronUp size={13} className="text-blue-500" /> : <ChevronDown size={13} className="text-blue-500" />
        ) : (
          <ChevronsUpDown size={13} className="text-slate-300" />
        )}
      </span>
    </TableHeader>
  );
}

export default function EmployeesPage() {
  const [search, setSearch] = useState("");
  const [pipFilter, setPipFilter] = useState("");
  const [linkedInFilter, setLinkedInFilter] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [employees, setEmployees] = useState<Employee[] | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [sortCol, setSortCol] = useState<SortCol | null>("dateOfJoining");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const curMonth = getCurrentMonthKey();
  const prevMonth = getPrevMonthKey();

  const loadEmployees = useCallback(async () => {
    const qs = new URLSearchParams();
    if (pipFilter) qs.set("linkedInStatus", pipFilter);
    if (search) qs.set("search", search);
    const res = await fetch(`/api/data/employees?${qs}`);
    if (res.ok) setEmployees(await res.json());
  }, [pipFilter, search]);

  useEffect(() => { loadEmployees(); }, [loadEmployees]);

  const handleSort = (col: SortCol) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  const sorted = useMemo(() => {
    if (!employees) return employees;
    let list = employees;
    if (linkedInFilter === "with") list = list.filter((e) => !!e.linkedInUrl);
    if (linkedInFilter === "without") list = list.filter((e) => !e.linkedInUrl);
    if (!sortCol) return list;
    return [...list].sort((a, b) => {
      let av: any, bv: any;
      switch (sortCol) {
        case "id":           av = Number(a.rmsEmployeeId); bv = Number(b.rmsEmployeeId); break;
        case "name":         av = a.name.toLowerCase(); bv = b.name.toLowerCase(); break;
        case "dateOfJoining": av = parseDateStr(a.dateOfJoining); bv = parseDateStr(b.dateOfJoining); break;
        case "reportingManager": av = (a.reportingManager ?? "").toLowerCase(); bv = (b.reportingManager ?? "").toLowerCase(); break;
        case "pipStatus":    av = a.pipIsActive ?? ""; bv = b.pipIsActive ?? ""; break;
        case "linkedin":     av = a.linkedInUrl ? 1 : 0; bv = b.linkedInUrl ? 1 : 0; break;
        case "curMonth":     av = a.utilizationData?.[curMonth] ?? -1; bv = b.utilizationData?.[curMonth] ?? -1; break;
        case "prevMonth":    av = a.utilizationData?.[prevMonth] ?? -1; bv = b.utilizationData?.[prevMonth] ?? -1; break;
        case "trend":        av = trendAvgOf(a, curMonth) ?? -1; bv = trendAvgOf(b, curMonth) ?? -1; break;
        default:             return 0;
      }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [employees, sortCol, sortDir, curMonth, prevMonth, linkedInFilter]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch("/api/sync", { method: "POST" });
      await loadEmployees();
    } finally {
      setSyncing(false);
    }
  };

  const lastSynced = employees?.[0]?.syncedAt;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Trainer Directory</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {employees ? `${employees.length} trainers` : "Loading…"}
            {lastSynced && ` · Last synced ${formatDate(lastSynced)}`}
          </p>
        </div>
        <Button size="sm" onClick={handleSync} loading={syncing}>
          <RefreshCw size={14} /> Sync from Koenig API
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-48 max-w-xs">
          <Input
            placeholder="Search by name, email, ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search size={14} />}
          />
        </div>
        <div className="w-44">
          <Select options={PIP_STATUS_OPTS} value={pipFilter} onChange={(e) => setPipFilter(e.target.value)} />
        </div>
        <div className="w-48">
          <Select options={LINKEDIN_OPTS} value={linkedInFilter} onChange={(e) => setLinkedInFilter(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <Card padding="none">
        {!sorted ? (
          <div className="p-8 space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <SortableHeader col="id" label="ID" sortCol={sortCol} sortDir={sortDir} onSort={handleSort} />
                <SortableHeader col="name" label="Name" sortCol={sortCol} sortDir={sortDir} onSort={handleSort} />
                <SortableHeader col="dateOfJoining" label="Joining Date" sortCol={sortCol} sortDir={sortDir} onSort={handleSort} />
                <SortableHeader col="reportingManager" label="Reporting Manager" sortCol={sortCol} sortDir={sortDir} onSort={handleSort} />
                <SortableHeader col="pipStatus" label="PIP Status" sortCol={sortCol} sortDir={sortDir} onSort={handleSort} />
                <SortableHeader col="linkedin" sortCol={sortCol} sortDir={sortDir} onSort={handleSort}>
                  <Linkedin size={12} /> LinkedIn
                </SortableHeader>
                <SortableHeader col="curMonth" label={curMonth} sortCol={sortCol} sortDir={sortDir} onSort={handleSort} className="text-center" />
                <SortableHeader col="prevMonth" label={prevMonth} sortCol={sortCol} sortDir={sortDir} onSort={handleSort} className="text-center" />
                <SortableHeader col="trend" sortCol={sortCol} sortDir={sortDir} onSort={handleSort} className="text-center">
                  <TrendingUp size={13} />
                </SortableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.length === 0 ? (
                <TableRow>
                  <TableCell className="py-12 text-center text-slate-400" colSpan={9}>
                    No trainers found
                  </TableCell>
                </TableRow>
              ) : (
                sorted.map((emp) => {
                  const curUtil = emp.utilizationData?.[curMonth];
                  const prevUtil = emp.utilizationData?.[prevMonth];
                  const pipColors = emp.pipIsActive
                    ? (PIP_STATUS_COLORS[emp.pipIsActive] ?? PIP_STATUS_COLORS["No"])
                    : PIP_STATUS_COLORS["No"];
                  const isExpanded = expanded === emp.id;
                  const trendAvg = trendAvgOf(emp, curMonth);

                  return (
                    <>
                      <TableRow
                        key={emp.id}
                        onClick={() => setExpanded(isExpanded ? null : emp.id)}
                        className="cursor-pointer"
                      >
                        <TableCell>
                          <span className="font-mono text-xs text-slate-500">{emp.rmsEmployeeId}</span>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-slate-900">{emp.name}</p>
                            <p className="text-xs text-slate-400">{emp.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-slate-600">{emp.dateOfJoining ?? "—"}</span>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm text-slate-700">{emp.reportingManager ?? "—"}</p>
                            {emp.managerEmail && (
                              <p className="text-xs text-slate-400">{emp.managerEmail}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {emp.pipIsActive ? (
                            <div>
                              <Badge className={cn(pipColors.bg, pipColors.text, "border", pipColors.border)}>
                                {emp.pipIsActive === "Yes" ? "Active PIP" : "Clear"}
                              </Badge>
                              {emp.pipIsActive === "Yes" && emp.pipStartDate && (
                                <p className="text-xs text-slate-400 mt-0.5">
                                  {emp.pipStartDate} → {emp.pipEndDate ?? "ongoing"}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </TableCell>
                        {/* LinkedIn — placeholder until API provides URLs */}
                        <TableCell>
                          {emp.linkedInUrl ? (
                            <a
                              href={emp.linkedInUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 text-xs font-medium"
                            >
                              <Linkedin size={13} /> View
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-300 text-xs">
                              <Clock size={11} /> Pending
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <UtilBadge value={curUtil} />
                        </TableCell>
                        <TableCell className="text-center">
                          <UtilBadge value={prevUtil} />
                        </TableCell>
                        <TableCell className="text-center">
                          {trendAvg !== undefined ? (
                            <span className={cn(
                              "text-xs font-medium",
                              trendAvg >= 60 ? "text-green-600" : trendAvg >= 40 ? "text-amber-600" : "text-red-600"
                            )}>
                              {trendAvg.toFixed(0)}%
                            </span>
                          ) : <span className="text-slate-300 text-xs">—</span>}
                        </TableCell>
                      </TableRow>

                      {/* Expanded row: utilization history */}
                      {isExpanded && emp.utilizationData && (
                        <TableRow key={`${emp.id}-expanded`} className="bg-slate-50">
                          <TableCell colSpan={9} className="py-4 px-6">
                            <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wide">
                              Utilization History — {emp.name}
                              {emp.perEmail && <span className="ml-3 normal-case font-normal text-slate-400">Personal: {emp.perEmail}</span>}
                              {emp.phone && <span className="ml-3 normal-case font-normal text-slate-400">Ph: {emp.phone}</span>}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {Object.entries(emp.utilizationData).map(([month, val]) => (
                                <div
                                  key={month}
                                  className={cn("flex flex-col items-center px-2.5 py-1.5 rounded border text-xs", utilizationBg(val))}
                                >
                                  <span className="font-semibold">{val.toFixed(0)}%</span>
                                  <span className="text-[10px] opacity-75">{month}</span>
                                </div>
                              ))}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
