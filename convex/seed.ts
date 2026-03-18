import { mutation } from "./_generated/server";

const MOCK_EMPLOYEES = [
  { id: "EMP001", name: "Aarav Sharma", email: "aarav.sharma@koenig-solutions.com", dept: "Engineering", designation: "Senior Developer", linkedin: "https://linkedin.com/in/aarav-sharma" },
  { id: "EMP002", name: "Priya Mehta", email: "priya.mehta@koenig-solutions.com", dept: "Engineering", designation: "Full Stack Developer", linkedin: "https://linkedin.com/in/priya-mehta-dev" },
  { id: "EMP003", name: "Rohan Gupta", email: "rohan.gupta@koenig-solutions.com", dept: "Sales", designation: "Account Executive", linkedin: "https://linkedin.com/in/rohan-gupta-sales" },
  { id: "EMP004", name: "Ananya Krishnan", email: "ananya.krishnan@koenig-solutions.com", dept: "HR", designation: "HR Manager", linkedin: "https://linkedin.com/in/ananya-krishnan-hr" },
  { id: "EMP005", name: "Vikram Singh", email: "vikram.singh@koenig-solutions.com", dept: "Engineering", designation: "DevOps Engineer", linkedin: "" },
  { id: "EMP006", name: "Neha Patel", email: "neha.patel@koenig-solutions.com", dept: "Marketing", designation: "Marketing Specialist", linkedin: "https://linkedin.com/in/neha-patel-marketing" },
  { id: "EMP007", name: "Arjun Nair", email: "arjun.nair@koenig-solutions.com", dept: "Engineering", designation: "Backend Developer", linkedin: "https://linkedin.com/in/arjun-nair-backend" },
  { id: "EMP008", name: "Kavya Reddy", email: "kavya.reddy@koenig-solutions.com", dept: "Finance", designation: "Finance Analyst", linkedin: "https://linkedin.com/in/kavya-reddy-finance" },
  { id: "EMP009", name: "Siddharth Joshi", email: "siddharth.joshi@koenig-solutions.com", dept: "Engineering", designation: "Frontend Developer", linkedin: "https://linkedin.com/in/siddharth-joshi-frontend" },
  { id: "EMP010", name: "Ishaan Verma", email: "ishaan.verma@koenig-solutions.com", dept: "Sales", designation: "Sales Manager", linkedin: "https://linkedin.com/in/ishaan-verma-sales" },
  { id: "EMP011", name: "Riya Desai", email: "riya.desai@koenig-solutions.com", dept: "Operations", designation: "Operations Lead", linkedin: "https://linkedin.com/in/riya-desai-ops" },
  { id: "EMP012", name: "Aditya Kumar", email: "aditya.kumar@koenig-solutions.com", dept: "Engineering", designation: "QA Engineer", linkedin: "https://linkedin.com/in/aditya-kumar-qa" },
  { id: "EMP013", name: "Tanvi Shah", email: "tanvi.shah@koenig-solutions.com", dept: "Marketing", designation: "Content Writer", linkedin: "https://linkedin.com/in/tanvi-shah-content" },
  { id: "EMP014", name: "Karan Malhotra", email: "karan.malhotra@koenig-solutions.com", dept: "Engineering", designation: "Data Engineer", linkedin: "https://linkedin.com/in/karan-malhotra-data" },
  { id: "EMP015", name: "Pooja Iyer", email: "pooja.iyer@koenig-solutions.com", dept: "HR", designation: "Recruiter", linkedin: "https://linkedin.com/in/pooja-iyer-recruiter" },
  { id: "EMP016", name: "Nikhil Bhatia", email: "nikhil.bhatia@koenig-solutions.com", dept: "Engineering", designation: "Cloud Architect", linkedin: "https://linkedin.com/in/nikhil-bhatia-cloud" },
  { id: "EMP017", name: "Shreya Agarwal", email: "shreya.agarwal@koenig-solutions.com", dept: "Finance", designation: "Senior Accountant", linkedin: "" },
  { id: "EMP018", name: "Rahul Saxena", email: "rahul.saxena@koenig-solutions.com", dept: "Sales", designation: "Business Development", linkedin: "https://linkedin.com/in/rahul-saxena-biz" },
  { id: "EMP019", name: "Divya Nambiar", email: "divya.nambiar@koenig-solutions.com", dept: "Operations", designation: "Project Coordinator", linkedin: "https://linkedin.com/in/divya-nambiar-pm" },
  { id: "EMP020", name: "Amit Tiwari", email: "amit.tiwari@koenig-solutions.com", dept: "Engineering", designation: "Security Engineer", linkedin: "https://linkedin.com/in/amit-tiwari-security" },
];

export const seedDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db.query("employees").first();
    if (existing) return { message: "Already seeded" };

    const now = Date.now();
    const employeeIds: string[] = [];

    // Seed employees
    for (const emp of MOCK_EMPLOYEES) {
      const id = await ctx.db.insert("employees", {
        rmsEmployeeId: emp.id,
        name: emp.name,
        email: emp.email,
        department: emp.dept,
        designation: emp.designation,
        linkedInUrl: emp.linkedin || undefined,
        linkedInStatus: emp.linkedin ? "VALID" : "MISSING",
        syncedAt: now,
        isActive: true,
      });
      employeeIds.push(emp.id);
    }

    // Seed default settings
    await ctx.db.insert("settings", {
      checkEmployer: true,
      checkPromotion: true,
      checkJobSeeking: true,
      promotionKeywords: [
        "promoted to", "excited to announce", "new role",
        "I'm thrilled", "happy to share", "joined", "starting a new chapter",
      ],
      jobSeekingKeywords: [
        "open to work", "looking for opportunities", "seeking new opportunities",
        "available for hire", "#opentowork", "job search",
      ],
      emailRecipients: ["hr@koenig-solutions.com", "compliance@koenig-solutions.com"],
      emailOnViolation: true,
      emailFinalReport: true,
      scheduleEnabled: true,
      scheduleCron: "0 9 1 * *",
      adminUserIds: [],
      updatedAt: now,
    });

    // Seed Run 1 — completed January
    const run1Id = await ctx.db.insert("complianceRuns", {
      runId: "RUN-2025-001",
      triggeredBy: "scheduler",
      triggeredAt: now - 58 * 24 * 60 * 60 * 1000,
      status: "COMPLETE",
      totalEmployees: 20,
      checkedCount: 18,
      violationCount: 2,
      skippedCount: 2,
      completedAt: now - 58 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000,
      durationMs: 45 * 60 * 1000,
    });

    // Checks for run 1
    const run1Checks = [
      { emp: "EMP001", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP002", status: "VIOLATION", employer: false, promo: false, jobSeek: false, type: "WRONG_EMPLOYER", details: "LinkedIn shows employment at TechCorp India, not Koenig Solutions" },
      { emp: "EMP003", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP004", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP005", status: "SKIPPED", employer: undefined, promo: undefined, jobSeek: undefined },
      { emp: "EMP006", status: "VIOLATION", employer: true, promo: true, jobSeek: false, type: "PROMOTION_FOUND", details: "Post detected: 'Excited to announce my new role as Marketing Director at StartupXYZ'" },
      { emp: "EMP007", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP008", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP009", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP010", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP011", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP012", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP013", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP014", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP015", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP016", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP017", status: "SKIPPED", employer: undefined, promo: undefined, jobSeek: undefined },
      { emp: "EMP018", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP019", status: "CLEAR", employer: true, promo: false, jobSeek: false },
      { emp: "EMP020", status: "CLEAR", employer: true, promo: false, jobSeek: false },
    ] as const;

    for (const check of run1Checks) {
      const emp = MOCK_EMPLOYEES.find((e) => e.id === check.emp)!;
      await ctx.db.insert("employeeChecks", {
        runId: run1Id,
        rmsEmployeeId: check.emp,
        employeeName: emp.name,
        department: emp.dept,
        linkedInUrl: emp.linkedin || undefined,
        status: check.status as "CLEAR" | "VIOLATION" | "SKIPPED",
        employerCorrect: check.employer,
        promotionFound: check.promo,
        jobSeekingFound: check.jobSeek,
        violationType: (check as { type?: string }).type as "WRONG_EMPLOYER" | "PROMOTION_FOUND" | undefined,
        violationDetails: (check as { details?: string }).details,
        checkedAt: run1Id ? now - 58 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000 : undefined,
      });
    }

    // Seed Run 2 — completed last month
    const run2Id = await ctx.db.insert("complianceRuns", {
      runId: "RUN-2025-002",
      triggeredBy: "scheduler",
      triggeredAt: now - 28 * 24 * 60 * 60 * 1000,
      status: "COMPLETE",
      totalEmployees: 20,
      checkedCount: 19,
      violationCount: 3,
      skippedCount: 1,
      completedAt: now - 28 * 24 * 60 * 60 * 1000 + 52 * 60 * 1000,
      durationMs: 52 * 60 * 1000,
    });

    // Checks for run 2 (a few violations, rest clear)
    const run2Violations = [
      { emp: "EMP003", type: "JOB_SEEKING", details: "Profile shows #OpenToWork banner; activity includes 'Seeking new opportunities in Sales'" },
      { emp: "EMP009", type: "WRONG_EMPLOYER", details: "Current employer on LinkedIn listed as 'Infosys' — not Koenig Solutions" },
      { emp: "EMP014", type: "PROMOTION_FOUND", details: "Recent post: 'Thrilled to announce I'm joining DataBricks as Senior Data Engineer!'" },
    ];

    for (const emp of MOCK_EMPLOYEES) {
      const violation = run2Violations.find((v) => v.emp === emp.id);
      const isSkipped = emp.id === "EMP017";

      await ctx.db.insert("employeeChecks", {
        runId: run2Id,
        rmsEmployeeId: emp.id,
        employeeName: emp.name,
        department: emp.dept,
        linkedInUrl: emp.linkedin || undefined,
        status: isSkipped ? "SKIPPED" : violation ? "VIOLATION" : "CLEAR",
        employerCorrect: isSkipped ? undefined : violation?.type === "WRONG_EMPLOYER" ? false : true,
        promotionFound: isSkipped ? undefined : violation?.type === "PROMOTION_FOUND" ? true : false,
        jobSeekingFound: isSkipped ? undefined : violation?.type === "JOB_SEEKING" ? true : false,
        violationType: violation?.type as "WRONG_EMPLOYER" | "PROMOTION_FOUND" | "JOB_SEEKING" | undefined,
        violationDetails: violation?.details,
        checkedAt: isSkipped ? undefined : now - 28 * 24 * 60 * 60 * 1000 + 40 * 60 * 1000,
        resolvedBy: violation ? "system" : undefined,
        resolvedAt: violation && emp.id !== "EMP014" ? now - 25 * 24 * 60 * 60 * 1000 : undefined,
        resolution: violation && emp.id !== "EMP014" ? "ACKNOWLEDGED" : undefined,
        resolutionNote: violation && emp.id !== "EMP014" ? "Reviewed by HR team" : undefined,
      });
    }

    // Seed Run 3 — IN_PROGRESS (current run for demo)
    const run3Id = await ctx.db.insert("complianceRuns", {
      runId: "RUN-2025-003",
      triggeredBy: "user_demo",
      triggeredAt: now - 30 * 60 * 1000,
      status: "IN_PROGRESS",
      totalEmployees: 20,
      checkedCount: 12,
      violationCount: 1,
      skippedCount: 1,
    });

    // Partial checks for run 3
    const run3Statuses: Record<string, { status: string; type?: string; details?: string }> = {
      EMP001: { status: "CLEAR" },
      EMP002: { status: "CLEAR" },
      EMP003: { status: "CLEAR" },
      EMP004: { status: "CLEAR" },
      EMP005: { status: "SKIPPED" },
      EMP006: { status: "CLEAR" },
      EMP007: { status: "CLEAR" },
      EMP008: { status: "VIOLATION", type: "JOB_SEEKING", details: "LinkedIn shows 'Open to Work' status and profile mentions actively seeking roles in fintech" },
      EMP009: { status: "CLEAR" },
      EMP010: { status: "CLEAR" },
      EMP011: { status: "CLEAR" },
      EMP012: { status: "CLEAR" },
    };

    for (const emp of MOCK_EMPLOYEES) {
      const result = run3Statuses[emp.id];
      if (!result) {
        // QUEUED
        await ctx.db.insert("employeeChecks", {
          runId: run3Id,
          rmsEmployeeId: emp.id,
          employeeName: emp.name,
          department: emp.dept,
          linkedInUrl: emp.linkedin || undefined,
          status: "QUEUED",
        });
      } else {
        await ctx.db.insert("employeeChecks", {
          runId: run3Id,
          rmsEmployeeId: emp.id,
          employeeName: emp.name,
          department: emp.dept,
          linkedInUrl: emp.linkedin || undefined,
          status: result.status as "CLEAR" | "VIOLATION" | "SKIPPED",
          employerCorrect: result.status === "SKIPPED" ? undefined : result.type === "WRONG_EMPLOYER" ? false : true,
          promotionFound: result.status === "SKIPPED" ? undefined : result.type === "PROMOTION_FOUND" ? true : false,
          jobSeekingFound: result.status === "SKIPPED" ? undefined : result.type === "JOB_SEEKING" ? true : false,
          violationType: result.type as "WRONG_EMPLOYER" | "PROMOTION_FOUND" | "JOB_SEEKING" | undefined,
          violationDetails: result.details,
          checkedAt: result.status !== "SKIPPED" && result.status !== "QUEUED" ? now - 15 * 60 * 1000 : undefined,
        });
      }
    }

    // Update employee last-check results
    const empResultMap: Record<string, string> = {
      EMP001: "CLEAR", EMP002: "CLEAR", EMP003: "CLEAR", EMP004: "CLEAR",
      EMP005: "SKIPPED", EMP006: "CLEAR", EMP007: "CLEAR", EMP008: "VIOLATION",
      EMP009: "CLEAR", EMP010: "CLEAR", EMP011: "CLEAR", EMP012: "CLEAR",
    };
    for (const [empId, result] of Object.entries(empResultMap)) {
      const employee = await ctx.db
        .query("employees")
        .withIndex("by_rmsEmployeeId", (q) => q.eq("rmsEmployeeId", empId))
        .first();
      if (employee) {
        await ctx.db.patch(employee._id, {
          lastCheckedAt: now - 15 * 60 * 1000,
          lastCheckResult: result as "CLEAR" | "VIOLATION" | "SKIPPED",
        });
      }
    }

    return {
      message: "Database seeded successfully",
      employees: MOCK_EMPLOYEES.length,
      runs: 3,
    };
  },
});
