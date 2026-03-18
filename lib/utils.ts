import { format, formatDistanceToNow } from "date-fns";

// Simple class name merger without clsx dependency
export function cn(...inputs: (string | undefined | null | false | Record<string, boolean>)[]): string {
  return inputs
    .flatMap((input) => {
      if (!input) return [];
      if (typeof input === "string") return [input];
      return Object.entries(input)
        .filter(([, v]) => v)
        .map(([k]) => k);
    })
    .join(" ");
}

export function formatDate(ts: number): string {
  return format(new Date(ts), "dd MMM yyyy, HH:mm");
}

export function formatDateShort(ts: number): string {
  return format(new Date(ts), "dd MMM yyyy");
}

export function formatRelative(ts: number): string {
  return formatDistanceToNow(new Date(ts), { addSuffix: true });
}

export function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

export type StatusColor = {
  bg: string;
  text: string;
  border: string;
  dot: string;
};

export const STATUS_COLORS: Record<string, StatusColor> = {
  QUEUED: { bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200", dot: "bg-slate-400" },
  IN_PROGRESS: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", dot: "bg-blue-500" },
  CLEAR: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", dot: "bg-green-500" },
  VIOLATION: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-500" },
  SKIPPED: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" },
  FAILED: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", dot: "bg-orange-500" },
  PAUSED: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", dot: "bg-purple-500" },
  CANCELLED: { bg: "bg-slate-100", text: "text-slate-500", border: "border-slate-200", dot: "bg-slate-400" },
  COMPLETE: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", dot: "bg-green-500" },
};

export const VIOLATION_TYPE_COLORS: Record<string, StatusColor> = {
  WRONG_EMPLOYER: { bg: "bg-red-100", text: "text-red-800", border: "border-red-300", dot: "bg-red-600" },
  PROMOTION_FOUND: { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-300", dot: "bg-orange-600" },
  JOB_SEEKING: { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-300", dot: "bg-yellow-600" },
  MULTIPLE: { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-300", dot: "bg-purple-600" },
};

export const VIOLATION_TYPE_LABELS: Record<string, string> = {
  WRONG_EMPLOYER: "Wrong Employer",
  PROMOTION_FOUND: "Promotion Found",
  JOB_SEEKING: "Job Seeking",
  MULTIPLE: "Multiple Violations",
};

export const RESOLUTION_LABELS: Record<string, string> = {
  ACKNOWLEDGED: "Acknowledged",
  FALSE_POSITIVE: "False Positive",
  ACTION_TAKEN: "Action Taken",
  ESCALATED: "Escalated",
};

export const LINKEDIN_STATUS_COLORS: Record<string, StatusColor> = {
  VALID: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", dot: "bg-green-500" },
  INACCESSIBLE: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" },
  MISSING: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-500" },
};

export const PIP_STATUS_COLORS: Record<string, StatusColor> = {
  Yes: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-500" },
  No: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", dot: "bg-green-500" },
};

export function utilizationColor(val: number): string {
  if (val >= 80) return "text-green-600";
  if (val >= 60) return "text-amber-600";
  if (val >= 40) return "text-orange-500";
  return "text-red-600";
}

export function utilizationBg(val: number): string {
  if (val >= 80) return "bg-green-50 border-green-200 text-green-700";
  if (val >= 60) return "bg-amber-50 border-amber-200 text-amber-700";
  if (val >= 40) return "bg-orange-50 border-orange-200 text-orange-600";
  return "bg-red-50 border-red-200 text-red-700";
}
