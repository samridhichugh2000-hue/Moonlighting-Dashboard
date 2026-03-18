"use client";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { PIP_STATUS_COLORS, utilizationBg, cn } from "@/lib/utils";
import { AlertTriangle, TrendingDown } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

type PipEmployee = {
  id: string;
  rmsEmployeeId: string;
  name: string;
  email: string;
  pipStartDate?: string;
  pipEndDate?: string;
  pipIsActive?: string;
  reportingManager?: string;
  utilizationData?: Record<string, number>;
};

function getCurrentMonthKey() {
  return format(new Date(), "MMM yyyy");
}

function getPrevMonthKey() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return format(d, "MMM yyyy");
}

export function ViolationsFeed() {
  const [employees, setEmployees] = useState<PipEmployee[] | null>(null);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/data/employees?linkedInStatus=PIP_ACTIVE");
      if (res.ok) setEmployees(await res.json());
    };
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, []);

  if (!employees) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  const recent = employees.slice(0, 10);
  const curMonth = getCurrentMonthKey();
  const prevMonth = getPrevMonthKey();

  if (recent.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-3">
          <AlertTriangle size={20} className="text-green-500" />
        </div>
        <p className="text-sm font-medium text-slate-700">No active PIP employees</p>
        <p className="text-xs text-slate-400 mt-1">All trainers are off PIP</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {recent.map((emp) => {
        const curUtil = emp.utilizationData?.[curMonth];
        const prevUtil = emp.utilizationData?.[prevMonth];
        return (
          <div
            key={emp.id}
            className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-red-50">
              <AlertTriangle size={14} className="text-red-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-slate-900 truncate">{emp.name}</span>
                <Badge className={cn(
                  PIP_STATUS_COLORS["Yes"].bg,
                  PIP_STATUS_COLORS["Yes"].text,
                  "border",
                  PIP_STATUS_COLORS["Yes"].border,
                )}>
                  PIP Active
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {emp.reportingManager ? `Manager: ${emp.reportingManager}` : emp.email}
              </p>
              {(emp.pipStartDate || emp.pipEndDate) && (
                <p className="text-xs text-slate-500 mt-1">
                  {emp.pipStartDate} → {emp.pipEndDate ?? "ongoing"}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              {curUtil !== undefined && (
                <span className={cn("text-xs font-semibold px-2 py-0.5 rounded border", utilizationBg(curUtil))}>
                  {curUtil.toFixed(0)}%
                </span>
              )}
              {prevUtil !== undefined && (
                <span className="text-xs text-slate-400 flex items-center gap-0.5">
                  <TrendingDown size={10} /> {prevMonth.split(" ")[0]}: {prevUtil.toFixed(0)}%
                </span>
              )}
            </div>
          </div>
        );
      })}
      {employees.length > 10 && (
        <Link
          href="/dashboard/employees"
          className="block text-center text-xs text-blue-600 hover:text-blue-700 py-2"
        >
          View all {employees.length} PIP employees →
        </Link>
      )}
    </div>
  );
}
