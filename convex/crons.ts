import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

// Note: Cron schedule is configurable from the Settings panel
// Default: 1st of each month at 9:00 AM IST (3:30 AM UTC)
// To enable, uncomment the cron below and deploy

const crons = cronJobs();

// Monthly compliance run — 1st of month at 9:00 AM IST
// crons.monthly(
//   "monthly-compliance-run",
//   { day: 1, hourUTC: 3, minuteUTC: 30 },
//   api.actions.rms.syncEmployeesFromRMS,
// );

export default crons;
