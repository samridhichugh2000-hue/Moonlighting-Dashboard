"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { VIOLATION_TYPE_COLORS, VIOLATION_TYPE_LABELS, RESOLUTION_LABELS, formatRelative } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { X, ExternalLink, CheckCircle } from "lucide-react";

interface ViolationPanelProps {
  check: {
    id: string;
    employeeName: string;
    rmsEmployeeId: string;
    department: string;
    linkedInUrl?: string;
    violationType?: string;
    violationDetails?: string;
    checkedAt?: number;
    resolvedAt?: number;
    resolution?: string;
    resolutionNote?: string;
    resolvedBy?: string;
  } | null;
  onClose: () => void;
}

const RESOLUTION_OPTIONS = [
  { value: "ACKNOWLEDGED", label: "Acknowledged" },
  { value: "FALSE_POSITIVE", label: "False Positive" },
  { value: "ACTION_TAKEN", label: "Action Taken" },
  { value: "ESCALATED", label: "Escalated" },
];

export function ViolationSidePanel({ check, onClose }: ViolationPanelProps) {
  const [resolution, setResolution] = useState<string>("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleResolve = async () => {
    if (!check || !resolution) return;
    setSaving(true);
    try {
      await fetch(`/api/data/violations/${check.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resolvedBy: "current_user",
          resolution,
          resolutionNote: note || undefined,
        }),
      });
      setSaved(true);
      setTimeout(() => {
        onClose();
        setSaved(false);
        setResolution("");
        setNote("");
      }, 1200);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {check && (
        <div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} />
      )}

      {/* Panel */}
      <div
        className={cn(
          "fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300",
          check ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-red-50">
          <div>
            <h3 className="text-sm font-semibold text-red-900">Violation Details</h3>
            <p className="text-xs text-red-600 mt-0.5">Review and resolve</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-red-100 text-red-400 hover:text-red-600"
          >
            <X size={16} />
          </button>
        </div>

        {check ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Employee info */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Employee</p>
              <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                <div>
                  <p className="text-base font-semibold text-slate-900">{check.employeeName}</p>
                  <p className="text-sm text-slate-500">{check.department} · {check.rmsEmployeeId}</p>
                </div>
                {check.linkedInUrl && (
                  <a
                    href={check.linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700"
                  >
                    <ExternalLink size={13} />
                    View LinkedIn Profile
                  </a>
                )}
              </div>
            </div>

            {/* Violation type */}
            {check.violationType && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Violation Type</p>
                <Badge
                  className={cn(
                    "text-sm px-3 py-1",
                    VIOLATION_TYPE_COLORS[check.violationType].bg,
                    VIOLATION_TYPE_COLORS[check.violationType].text,
                    "border",
                    VIOLATION_TYPE_COLORS[check.violationType].border
                  )}
                >
                  {VIOLATION_TYPE_LABELS[check.violationType]}
                </Badge>
              </div>
            )}

            {/* Details */}
            {check.violationDetails && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Details</p>
                <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                  <p className="text-sm text-red-800">{check.violationDetails}</p>
                </div>
              </div>
            )}

            {/* Detected at */}
            {check.checkedAt && (
              <p className="text-xs text-slate-400">
                Detected {formatRelative(check.checkedAt)}
              </p>
            )}

            {/* Already resolved */}
            {check.resolvedAt ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={16} className="text-green-600" />
                  <span className="text-sm font-semibold text-green-800">Resolved</span>
                </div>
                <p className="text-sm text-green-700">
                  {RESOLUTION_LABELS[check.resolution ?? ""] ?? check.resolution}
                </p>
                {check.resolutionNote && (
                  <p className="text-xs text-green-600 mt-1">{check.resolutionNote}</p>
                )}
              </div>
            ) : (
              /* Resolution form */
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Resolve Violation</p>
                  <Select
                    label="Resolution"
                    options={RESOLUTION_OPTIONS}
                    placeholder="Select resolution..."
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Note (optional)</label>
                  <textarea
                    className="block w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                    placeholder="Add a note about this resolution..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={handleResolve}
                  disabled={!resolution}
                  loading={saving}
                >
                  {saved ? (
                    <><CheckCircle size={16} /> Resolved!</>
                  ) : (
                    "Mark as Resolved"
                  )}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm text-slate-400">Select a violation to review</p>
          </div>
        )}
      </div>
    </>
  );
}
