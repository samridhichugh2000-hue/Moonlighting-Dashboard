import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getRuns = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("complianceRuns")
      .order("desc")
      .collect();
  },
});

export const getRunById = query({
  args: { id: v.id("complianceRuns") },
  handler: async (ctx, { id }) => {
    return await ctx.db.get(id);
  },
});

export const getActiveRun = query({
  args: {},
  handler: async (ctx) => {
    const runs = await ctx.db
      .query("complianceRuns")
      .order("desc")
      .collect();
    return runs.find((r) => r.status === "IN_PROGRESS" || r.status === "PAUSED") ?? null;
  },
});

export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    const [employees, runs, checks] = await Promise.all([
      ctx.db.query("employees").collect(),
      ctx.db.query("complianceRuns").collect(),
      ctx.db.query("employeeChecks").collect(),
    ]);

    const activeEmployees = employees.filter((e) => e.isActive).length;

    const now = Date.now();
    const startOfMonth = new Date(now);
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const thisMonthRuns = runs.filter(
      (r) => r.triggeredAt >= startOfMonth.getTime() && r.status === "COMPLETE"
    );
    const thisMonthCheckedIds = new Set<string>();
    for (const run of thisMonthRuns) {
      const runChecks = checks.filter((c) => c.runId === run._id);
      runChecks.forEach((c) => thisMonthCheckedIds.add(c.rmsEmployeeId));
    }

    const activeViolations = checks.filter(
      (c) => c.status === "VIOLATION" && !c.resolvedAt
    ).length;

    const completedRuns = runs.filter((r) => r.status === "COMPLETE");
    const totalChecked = completedRuns.reduce((sum, r) => sum + r.checkedCount, 0);
    const totalViolations = completedRuns.reduce((sum, r) => sum + r.violationCount, 0);
    const complianceRate =
      totalChecked > 0
        ? Math.round(((totalChecked - totalViolations) / totalChecked) * 100)
        : 100;

    return {
      totalEmployees: activeEmployees,
      checkedThisMonth: thisMonthCheckedIds.size,
      activeViolations,
      complianceRate,
      totalRuns: runs.length,
      lastRunAt: runs[0]?.triggeredAt ?? null,
    };
  },
});

export const createRun = mutation({
  args: {
    triggeredBy: v.string(),
    totalEmployees: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, { triggeredBy, totalEmployees, notes }) => {
    const count = await ctx.db.query("complianceRuns").collect();
    const runNumber = String(count.length + 1).padStart(3, "0");
    const year = new Date().getFullYear();
    const runId = `RUN-${year}-${runNumber}`;

    const id = await ctx.db.insert("complianceRuns", {
      runId,
      triggeredBy,
      triggeredAt: Date.now(),
      status: "IN_PROGRESS",
      totalEmployees,
      checkedCount: 0,
      violationCount: 0,
      skippedCount: 0,
      notes,
    });
    return { id, runId };
  },
});

export const updateRunStatus = mutation({
  args: {
    id: v.id("complianceRuns"),
    status: v.union(
      v.literal("QUEUED"),
      v.literal("IN_PROGRESS"),
      v.literal("COMPLETE"),
      v.literal("PAUSED"),
      v.literal("CANCELLED"),
      v.literal("FAILED")
    ),
    checkedCount: v.optional(v.number()),
    violationCount: v.optional(v.number()),
    skippedCount: v.optional(v.number()),
  },
  handler: async (ctx, { id, status, checkedCount, violationCount, skippedCount }) => {
    const run = await ctx.db.get(id);
    if (!run) throw new Error("Run not found");

    const updates: Partial<typeof run> = { status };
    if (checkedCount !== undefined) updates.checkedCount = checkedCount;
    if (violationCount !== undefined) updates.violationCount = violationCount;
    if (skippedCount !== undefined) updates.skippedCount = skippedCount;

    if (status === "COMPLETE" || status === "CANCELLED" || status === "FAILED") {
      updates.completedAt = Date.now();
      updates.durationMs = Date.now() - run.triggeredAt;
    }

    await ctx.db.patch(id, updates);
  },
});
