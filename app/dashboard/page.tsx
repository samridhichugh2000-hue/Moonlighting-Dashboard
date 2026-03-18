"use client";
import { useEffect, useState } from "react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, AlertTriangle, RefreshCw, FileDown, Play, ClipboardList } from "lucide-react";
import Link from "next/link";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";

type Stats = {
  totalEmployees: number;
  activePip: number;
  totalRuns: number;
  totalViolations: number;
  currentMonthKey?: string;
  runsChart: { label: string; violations: number; checked: number; date: string }[];
};

type ActiveChart = "runs" | "violations" | null;

const CHART_COLORS = {
  blue: "#3b82f6",
  red: "#ef4444",
  green: "#22c55e",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [activeChart, setActiveChart] = useState<ActiveChart>(null);

  const loadStats = async () => {
    const res = await fetch("/api/data/stats");
    if (res.ok) setStats(await res.json());
  };

  useEffect(() => {
    loadStats();
    const id = setInterval(loadStats, 30000);
    return () => clearInterval(id);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch("/api/sync", { method: "POST" });
      await loadStats();
    } finally {
      setSyncing(false);
    }
  };

  const handleKpiClick = (chart: ActiveChart) => {
    setActiveChart((prev) => (prev === chart ? null : chart));
  };

  if (!stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => <div key={i} className="h-32 bg-slate-200 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">Trainer compliance dashboard · Koenig Solutions</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleSync} loading={syncing}>
            <RefreshCw size={14} /> Sync from Koenig API
          </Button>
          <Link href="/dashboard/reports">
            <Button variant="outline" size="sm">
              <FileDown size={14} /> Export
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          onClick={() => handleKpiClick("runs")}
          className={`cursor-pointer rounded-xl transition-shadow ${activeChart === "runs" ? "ring-2 ring-blue-400" : ""}`}
        >
          <KpiCard
            title="Compliance Runs"
            value={stats.totalRuns}
            subtitle="Total runs executed · click to view chart"
            icon={ClipboardList}
            iconColor="bg-blue-50 text-blue-600"
          />
        </div>
        <div
          onClick={() => handleKpiClick("violations")}
          className={`cursor-pointer rounded-xl transition-shadow ${activeChart === "violations" ? "ring-2 ring-red-400" : ""}`}
        >
          <KpiCard
            title="Total Violations"
            value={stats.totalViolations}
            subtitle="Across all runs · click to view chart"
            icon={AlertTriangle}
            iconColor={stats.totalViolations > 0 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}
          />
        </div>
      </div>

      {/* Chart panel */}
      {activeChart && (
        <Card>
          {activeChart === "runs" && (
            <>
              <CardHeader className="px-0 pt-0 pb-4">
                <CardTitle>Compliance Runs — Checked vs Violations per Run</CardTitle>
              </CardHeader>
              {stats.runsChart.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-10">No runs recorded yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={stats.runsChart} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      formatter={(val: any, name: any) => [val, name === "violations" ? "Violations" : "Checked"]}
                      labelFormatter={(l) => `Run: ${l}`}
                    />
                    <Bar dataKey="checked" name="Checked" fill={CHART_COLORS.blue} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="violations" name="Violations" fill={CHART_COLORS.red} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </>
          )}

          {activeChart === "violations" && (
            <>
              <CardHeader className="px-0 pt-0 pb-4">
                <CardTitle>Violations per Run</CardTitle>
              </CardHeader>
              {stats.runsChart.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-10">No violation data yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={stats.runsChart} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip formatter={(val: any) => [val, "Violations"]} labelFormatter={(l) => `Run: ${l}`} />
                    <Bar dataKey="violations" name="Violations" fill={CHART_COLORS.red} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </>
          )}
        </Card>
      )}

      {/* Summary + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <Card>
            <CardTitle className="mb-4">Trainer Summary</CardTitle>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Trainers", value: stats.totalEmployees, color: "text-slate-900" },
                { label: "Active PIP", value: stats.activePip, color: stats.activePip > 0 ? "text-red-600" : "text-green-600" },
                { label: "Compliance Runs", value: stats.totalRuns, color: "text-blue-600" },
                { label: "Total Violations", value: stats.totalViolations, color: stats.totalViolations > 0 ? "text-red-600" : "text-green-600" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-slate-50 rounded-lg p-4 text-center">
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-slate-500 mt-1">{label}</p>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        <div>
          <Card>
            <CardTitle className="mb-4">Quick Actions</CardTitle>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={handleSync} loading={syncing}>
                <RefreshCw size={16} className="text-slate-500" /> Sync Employee Data
              </Button>
              <Link href="/dashboard/employees" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <AlertTriangle size={16} className="text-red-500" /> View PIP Employees ({stats.activePip})
                </Button>
              </Link>
              <Link href="/dashboard/runs" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Play size={16} className="text-blue-500" /> View Compliance Runs
                </Button>
              </Link>
              <Link href="/dashboard/reports" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FileDown size={16} className="text-slate-500" /> Export Report
                </Button>
              </Link>
              <Link href="/dashboard/employees" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Users size={16} className="text-slate-500" /> Trainer Directory
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
