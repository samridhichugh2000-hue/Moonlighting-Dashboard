import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db.query("settings").order("desc").first();
    return settings ?? null;
  },
});

export const updateSettings = mutation({
  args: {
    rmsBaseUrl: v.optional(v.string()),
    rmsAuthMethod: v.optional(v.union(v.literal("token"), v.literal("basic"), v.literal("none"))),
    rmsApiToken: v.optional(v.string()),
    checkEmployer: v.optional(v.boolean()),
    checkPromotion: v.optional(v.boolean()),
    checkJobSeeking: v.optional(v.boolean()),
    promotionKeywords: v.optional(v.array(v.string())),
    jobSeekingKeywords: v.optional(v.array(v.string())),
    emailRecipients: v.optional(v.array(v.string())),
    emailOnViolation: v.optional(v.boolean()),
    emailFinalReport: v.optional(v.boolean()),
    scheduleEnabled: v.optional(v.boolean()),
    scheduleCron: v.optional(v.string()),
    adminUserIds: v.optional(v.array(v.string())),
    updatedBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("settings").order("desc").first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        ...args,
        updatedAt: Date.now(),
      });
      return existing._id;
    } else {
      // Create default settings
      return await ctx.db.insert("settings", {
        rmsBaseUrl: args.rmsBaseUrl,
        rmsAuthMethod: args.rmsAuthMethod ?? "token",
        rmsApiToken: args.rmsApiToken,
        checkEmployer: args.checkEmployer ?? true,
        checkPromotion: args.checkPromotion ?? true,
        checkJobSeeking: args.checkJobSeeking ?? true,
        promotionKeywords: args.promotionKeywords ?? [
          "promoted to",
          "excited to announce",
          "new role",
          "I'm thrilled",
          "happy to share",
          "joined",
          "starting a new chapter",
        ],
        jobSeekingKeywords: args.jobSeekingKeywords ?? [
          "open to work",
          "looking for opportunities",
          "seeking new opportunities",
          "available for hire",
          "#opentowork",
          "job search",
        ],
        emailRecipients: args.emailRecipients ?? [],
        emailOnViolation: args.emailOnViolation ?? true,
        emailFinalReport: args.emailFinalReport ?? true,
        scheduleEnabled: args.scheduleEnabled ?? false,
        scheduleCron: args.scheduleCron ?? "0 9 1 * *",
        adminUserIds: args.adminUserIds ?? [],
        updatedAt: Date.now(),
        updatedBy: args.updatedBy,
      });
    }
  },
});

export const initDefaultSettings = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("settings").first();
    if (existing) return existing._id;

    return await ctx.db.insert("settings", {
      checkEmployer: true,
      checkPromotion: true,
      checkJobSeeking: true,
      promotionKeywords: [
        "promoted to",
        "excited to announce",
        "new role",
        "I'm thrilled",
        "happy to share",
        "joined",
        "starting a new chapter",
      ],
      jobSeekingKeywords: [
        "open to work",
        "looking for opportunities",
        "seeking new opportunities",
        "available for hire",
        "#opentowork",
        "job search",
      ],
      emailRecipients: [],
      emailOnViolation: true,
      emailFinalReport: true,
      scheduleEnabled: false,
      scheduleCron: "0 9 1 * *",
      adminUserIds: [],
      updatedAt: Date.now(),
    });
  },
});
