"use client";
import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatRelative } from "@/lib/utils";
import { Pause, X, ArrowRight } from "lucide-react";
import Link from "next/link";

type ActiveRun = {
  id: string;
  runId: string;
  status: string;
  totalEmployees: number;
  checkedCount: number;
  violationCount: number;
  skippedCount: number;
  triggeredAt: number;
};

export function RunProgress() {
  const [activeRun, setActiveRun] = useState<ActiveRun | null>(null);

  const load = async () => {
    const res = await fetch("/api/data/runs/active");
    if (res.ok) setActiveRun(await res.json());
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  if (!activeRun) return null;

  const progress =
    activeRun.totalEmployees > 0
      ? Math.round((activeRun.checkedCount / activeRun.totalEmployees) * 100)
      : 0;

  const updateStatus = async (status: string) => {
    await fetch(`/api/data/runs/${activeRun.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  };

  return (
    <div className="bg-blue-950 text-white rounded-xl p-5 border border-blue-800">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-blue-400 animate-pulse" />
            <span className="text-sm font-semibold">
              {activeRun.status === "PAUSED" ? "Run Paused" : "Run In Progress"}
            </span>
          </div>
          <Badge className="bg-blue-800/60 text-blue-200 border-blue-700">
            {activeRun.runId}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          {activeRun.status === "PAUSED" ? (
            <Button size="sm" variant="ghost" className="text-blue-200 hover:text-white hover:bg-blue-800" onClick={() => updateStatus("IN_PROGRESS")}>
              Resume
            </Button>
          ) : (
            <Button size="sm" variant="ghost" className="text-blue-200 hover:text-white hover:bg-blue-800" onClick={() => updateStatus("PAUSED")}>
              <Pause size={14} /> Pause
            </Button>
          )}
          <Button size="sm" variant="ghost" className="text-red-300 hover:text-white hover:bg-red-900/50" onClick={() => updateStatus("CANCELLED")}>
            <X size={14} /> Cancel
          </Button>
          <Link href={`/dashboard/runs/${activeRun.id}`}>
            <Button size="sm" variant="ghost" className="text-blue-200 hover:text-white hover:bg-blue-800">
              View <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
      </div>

      <Progress
        value={progress}
        barClassName="bg-blue-400"
        className="mb-3"
        showLabel
      />

      <div className="flex items-center gap-6 text-sm text-blue-300">
        <span>{activeRun.checkedCount} / {activeRun.totalEmployees} checked</span>
        <span className="text-red-300">{activeRun.violationCount} violations</span>
        <span className="text-amber-300">{activeRun.skippedCount} skipped</span>
        <span className="ml-auto text-blue-400 text-xs">Started {formatRelative(activeRun.triggeredAt)}</span>
      </div>
    </div>
  );
}
