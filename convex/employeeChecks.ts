import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getChecksForRun = query({
  args: {
    runId: v.id("complianceRuns"),
    status: v.optional(v.string()),
    search: v.optional(v.string()),
  },
  handler: async (ctx, { runId, status, search }) => {
    let checks = await ctx.db
      .query("employeeChecks")
      .withIndex("by_runId", (q) => q.eq("runId", runId))
      .collect();

    if (status && status !== "ALL") {
      checks = checks.filter((c) => c.status === status);
    }

    if (search) {
      const lower = search.toLowerCase();
      checks = checks.filter(
        (c) =>
          c.employeeName.toLowerCase().includes(lower) ||
          c.rmsEmployeeId.toLowerCase().includes(lower)
      );
    }

    return checks;
  },
});

export const getAllViolations = query({
  args: {
    violationType: v.optional(v.string()),
    resolved: v.optional(v.boolean()),
  },
  handler: async (ctx, { violationType, resolved }) => {
    let checks = await ctx.db
      .query("employeeChecks")
      .withIndex("by_status", (q) => q.eq("status", "VIOLATION"))
      .collect();

    if (violationType) {
      checks = checks.filter((c) => c.violationType === violationType);
    }

    if (resolved !== undefined) {
      checks = checks.filter((c) =>
        resolved ? !!c.resolvedAt : !c.resolvedAt
      );
    }

    // Enrich with run info
    const runIds = Array.from(new Set(checks.map((c) => c.runId)));
    const runs = await Promise.all(runIds.map((id) => ctx.db.get(id)));
    const runMap = new Map(runs.filter(Boolean).map((r) => [r!._id, r]));

    return checks.map((c) => ({
      ...c,
      run: runMap.get(c.runId) ?? null,
    }));
  },
});

export const upsertEmployeeCheck = mutation({
  args: {
    runId: v.id("complianceRuns"),
    rmsEmployeeId: v.string(),
    employeeName: v.string(),
    department: v.string(),
    linkedInUrl: v.optional(v.string()),
    status: v.union(
      v.literal("QUEUED"),
      v.literal("IN_PROGRESS"),
      v.literal("CLEAR"),
      v.literal("VIOLATION"),
      v.literal("SKIPPED"),
      v.literal("FAILED")
    ),
    employerCorrect: v.optional(v.boolean()),
    promotionFound: v.optional(v.boolean()),
    jobSeekingFound: v.optional(v.boolean()),
    violationType: v.optional(v.union(
      v.literal("WRONG_EMPLOYER"),
      v.literal("PROMOTION_FOUND"),
      v.literal("JOB_SEEKING"),
      v.literal("MULTIPLE")
    )),
    violationDetails: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("employeeChecks")
      .withIndex("by_employee_run", (q) =>
        q.eq("rmsEmployeeId", args.rmsEmployeeId).eq("runId", args.runId)
      )
      .first();

    const data = {
      ...args,
      checkedAt:
        args.status === "CLEAR" ||
        args.status === "VIOLATION" ||
        args.status === "SKIPPED" ||
        args.status === "FAILED"
          ? Date.now()
          : undefined,
    };

    if (existing) {
      await ctx.db.patch(existing._id, data);
      return existing._id;
    } else {
      return await ctx.db.insert("employeeChecks", data);
    }
  },
});

export const resolveViolation = mutation({
  args: {
    id: v.id("employeeChecks"),
    resolvedBy: v.string(),
    resolution: v.union(
      v.literal("ACKNOWLEDGED"),
      v.literal("FALSE_POSITIVE"),
      v.literal("ACTION_TAKEN"),
      v.literal("ESCALATED")
    ),
    resolutionNote: v.optional(v.string()),
  },
  handler: async (ctx, { id, resolvedBy, resolution, resolutionNote }) => {
    await ctx.db.patch(id, {
      resolvedBy,
      resolvedAt: Date.now(),
      resolution,
      resolutionNote,
    });
  },
});
