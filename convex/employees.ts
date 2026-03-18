import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getEmployees = query({
  args: {
    department: v.optional(v.string()),
    linkedInStatus: v.optional(v.string()),
    lastResult: v.optional(v.string()),
    search: v.optional(v.string()),
  },
  handler: async (ctx, { department, linkedInStatus, lastResult, search }) => {
    let employees = await ctx.db.query("employees").collect();

    employees = employees.filter((e) => e.isActive);

    if (department) {
      employees = employees.filter((e) => e.department === department);
    }

    if (linkedInStatus) {
      employees = employees.filter((e) => e.linkedInStatus === linkedInStatus);
    }

    if (lastResult) {
      employees = employees.filter((e) => e.lastCheckResult === lastResult);
    }

    if (search) {
      const lower = search.toLowerCase();
      employees = employees.filter(
        (e) =>
          e.name.toLowerCase().includes(lower) ||
          e.rmsEmployeeId.toLowerCase().includes(lower) ||
          e.email.toLowerCase().includes(lower)
      );
    }

    return employees;
  },
});

export const upsertEmployee = mutation({
  args: {
    rmsEmployeeId: v.string(),
    name: v.string(),
    email: v.string(),
    department: v.string(),
    designation: v.string(),
    linkedInUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("employees")
      .withIndex("by_rmsEmployeeId", (q) =>
        q.eq("rmsEmployeeId", args.rmsEmployeeId)
      )
      .first();

    const linkedInStatus = args.linkedInUrl ? "VALID" : "MISSING";
    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        ...args,
        linkedInStatus,
        syncedAt: now,
      });
      return existing._id;
    } else {
      return await ctx.db.insert("employees", {
        ...args,
        linkedInStatus,
        syncedAt: now,
        isActive: true,
      });
    }
  },
});

export const updateEmployeeCheckResult = mutation({
  args: {
    rmsEmployeeId: v.string(),
    lastCheckedAt: v.number(),
    lastCheckResult: v.union(
      v.literal("CLEAR"),
      v.literal("VIOLATION"),
      v.literal("SKIPPED"),
      v.literal("FAILED")
    ),
    linkedInStatus: v.optional(v.union(
      v.literal("VALID"),
      v.literal("INACCESSIBLE"),
      v.literal("MISSING")
    )),
  },
  handler: async (ctx, { rmsEmployeeId, lastCheckedAt, lastCheckResult, linkedInStatus }) => {
    const employee = await ctx.db
      .query("employees")
      .withIndex("by_rmsEmployeeId", (q) =>
        q.eq("rmsEmployeeId", rmsEmployeeId)
      )
      .first();

    if (!employee) return;

    const updates: Record<string, unknown> = { lastCheckedAt, lastCheckResult };
    if (linkedInStatus) updates.linkedInStatus = linkedInStatus;

    await ctx.db.patch(employee._id, updates);
  },
});

export const getDepartments = query({
  args: {},
  handler: async (ctx) => {
    const employees = await ctx.db.query("employees").collect();
    const depts = Array.from(new Set(employees.map((e) => e.department))).sort();
    return depts;
  },
});
