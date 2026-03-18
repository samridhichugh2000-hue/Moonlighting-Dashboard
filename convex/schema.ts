import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  complianceRuns: defineTable({
    runId: v.string(),           // human-readable e.g. "RUN-2024-001"
    triggeredBy: v.string(),     // Clerk user ID or "scheduler"
    triggeredAt: v.number(),     // Unix ms
    status: v.union(
      v.literal("QUEUED"),
      v.literal("IN_PROGRESS"),
      v.literal("COMPLETE"),
      v.literal("PAUSED"),
      v.literal("CANCELLED"),
      v.literal("FAILED")
    ),
    totalEmployees: v.number(),
    checkedCount: v.number(),
    violationCount: v.number(),
    skippedCount: v.number(),
    completedAt: v.optional(v.number()),
    durationMs: v.optional(v.number()),
    notes: v.optional(v.string()),
  }),

  employeeChecks: defineTable({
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
    // Check results
    employerCorrect: v.optional(v.boolean()),
    promotionFound: v.optional(v.boolean()),
    jobSeekingFound: v.optional(v.boolean()),
    // Violation details
    violationType: v.optional(v.union(
      v.literal("WRONG_EMPLOYER"),
      v.literal("PROMOTION_FOUND"),
      v.literal("JOB_SEEKING"),
      v.literal("MULTIPLE")
    )),
    violationDetails: v.optional(v.string()),
    // Resolution
    resolvedBy: v.optional(v.string()),   // Clerk user ID
    resolvedAt: v.optional(v.number()),
    resolution: v.optional(v.union(
      v.literal("ACKNOWLEDGED"),
      v.literal("FALSE_POSITIVE"),
      v.literal("ACTION_TAKEN"),
      v.literal("ESCALATED")
    )),
    resolutionNote: v.optional(v.string()),
    // Metadata
    checkedAt: v.optional(v.number()),
    rawLinkedInData: v.optional(v.string()),  // JSON string for debugging
  })
    .index("by_runId", ["runId"])
    .index("by_status", ["status"])
    .index("by_employee_run", ["rmsEmployeeId", "runId"]),

  employees: defineTable({
    rmsEmployeeId: v.string(),
    name: v.string(),
    email: v.string(),
    department: v.string(),
    designation: v.string(),
    linkedInUrl: v.optional(v.string()),
    linkedInStatus: v.union(
      v.literal("VALID"),
      v.literal("INACCESSIBLE"),
      v.literal("MISSING")
    ),
    lastCheckedAt: v.optional(v.number()),
    lastCheckResult: v.optional(v.union(
      v.literal("CLEAR"),
      v.literal("VIOLATION"),
      v.literal("SKIPPED"),
      v.literal("FAILED")
    )),
    syncedAt: v.number(),
    isActive: v.boolean(),
  })
    .index("by_rmsEmployeeId", ["rmsEmployeeId"])
    .index("by_department", ["department"]),

  settings: defineTable({
    // Singleton — always fetch the latest doc
    rmsBaseUrl: v.optional(v.string()),
    rmsAuthMethod: v.optional(v.union(v.literal("token"), v.literal("basic"), v.literal("none"))),
    rmsApiToken: v.optional(v.string()),  // stored masked

    // Check feature toggles
    checkEmployer: v.boolean(),
    checkPromotion: v.boolean(),
    checkJobSeeking: v.boolean(),

    // Keywords
    promotionKeywords: v.array(v.string()),
    jobSeekingKeywords: v.array(v.string()),

    // Email config
    emailRecipients: v.array(v.string()),
    emailOnViolation: v.boolean(),
    emailFinalReport: v.boolean(),

    // Schedule
    scheduleEnabled: v.boolean(),
    scheduleCron: v.string(),

    // Access control (Clerk user IDs → roles)
    adminUserIds: v.array(v.string()),

    updatedAt: v.number(),
    updatedBy: v.optional(v.string()),
  }),
});
