"use client";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AlertTriangle, Save, Plus, X, Check } from "lucide-react";

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [rmsBaseUrl, setRmsBaseUrl] = useState("");
  const [rmsAuthMethod, setRmsAuthMethod] = useState<"token" | "basic" | "none">("token");
  const [rmsApiToken, setRmsApiToken] = useState("");
  const [checkEmployer, setCheckEmployer] = useState(true);
  const [checkPromotion, setCheckPromotion] = useState(true);
  const [checkJobSeeking, setCheckJobSeeking] = useState(true);
  const [promotionKeywords, setPromotionKeywords] = useState<string[]>([]);
  const [jobSeekingKeywords, setJobSeekingKeywords] = useState<string[]>([]);
  const [emailRecipients, setEmailRecipients] = useState<string[]>([]);
  const [emailOnViolation, setEmailOnViolation] = useState(true);
  const [emailFinalReport, setEmailFinalReport] = useState(true);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleCron, setScheduleCron] = useState("0 9 1 * *");
  const [newPromoKw, setNewPromoKw] = useState("");
  const [newJobKw, setNewJobKw] = useState("");
  const [newEmail, setNewEmail] = useState("");

  useEffect(() => {
    fetch("/api/data/settings")
      .then((r) => r.json())
      .then((s) => {
        if (!s) return;
        setRmsBaseUrl(s.rmsBaseUrl ?? "");
        setRmsAuthMethod(s.rmsAuthMethod ?? "token");
        setRmsApiToken(s.rmsApiToken ?? "");
        setCheckEmployer(s.checkEmployer);
        setCheckPromotion(s.checkPromotion);
        setCheckJobSeeking(s.checkJobSeeking);
        setPromotionKeywords([...s.promotionKeywords]);
        setJobSeekingKeywords([...s.jobSeekingKeywords]);
        setEmailRecipients([...s.emailRecipients]);
        setEmailOnViolation(s.emailOnViolation);
        setEmailFinalReport(s.emailFinalReport);
        setScheduleEnabled(s.scheduleEnabled);
        setScheduleCron(s.scheduleCron);
        setLoaded(true);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/data/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rmsBaseUrl: rmsBaseUrl || undefined,
          rmsAuthMethod,
          rmsApiToken: rmsApiToken || undefined,
          checkEmployer,
          checkPromotion,
          checkJobSeeking,
          promotionKeywords,
          jobSeekingKeywords,
          emailRecipients,
          emailOnViolation,
          emailFinalReport,
          scheduleEnabled,
          scheduleCron,
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const Toggle = ({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) => (
    <label className="flex items-center gap-3 cursor-pointer">
      <div
        className={cn(
          "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
          value ? "bg-blue-600" : "bg-slate-200"
        )}
        onClick={() => onChange(!value)}
      >
        <span
          className={cn(
            "inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform"
          )}
          style={{ transform: value ? "translateX(18px)" : "translateX(2px)" }}
        />
      </div>
      <span className="text-sm text-slate-700">{label}</span>
    </label>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Configure the compliance monitoring system</p>
        </div>
        <Button onClick={handleSave} loading={saving}>
          {saved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
        </Button>
      </div>

      {/* RMS Config */}
      <Card>
        <CardHeader>
          <CardTitle>RMS Integration</CardTitle>
          <Badge className="bg-amber-100 text-amber-700 border border-amber-200">
            <AlertTriangle size={11} /> Placeholder
          </Badge>
        </CardHeader>
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
            ⚠️ RMS API connection is not yet configured. Fill in the details below once the RMS API endpoint is available.
          </div>
          <Input
            label="RMS Base URL"
            placeholder="https://rms.koenig-solutions.com/api"
            value={rmsBaseUrl}
            onChange={(e) => setRmsBaseUrl(e.target.value)}
          />
          <Select
            label="Authentication Method"
            options={[
              { value: "token", label: "Bearer Token" },
              { value: "basic", label: "Basic Auth" },
              { value: "none", label: "No Auth" },
            ]}
            value={rmsAuthMethod}
            onChange={(e) => setRmsAuthMethod(e.target.value as "token" | "basic" | "none")}
          />
          <Input
            label="API Token / Secret"
            type="password"
            placeholder="••••••••••••"
            value={rmsApiToken}
            onChange={(e) => setRmsApiToken(e.target.value)}
          />
        </div>
      </Card>

      {/* Check Toggles */}
      <Card>
        <CardHeader>
          <CardTitle>Check Configuration</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          <Toggle value={checkEmployer} onChange={setCheckEmployer} label="Employer verification — check LinkedIn current employer matches Koenig Solutions" />
          <Toggle value={checkPromotion} onChange={setCheckPromotion} label="Promotion detection — scan for external promotion announcements" />
          <Toggle value={checkJobSeeking} onChange={setCheckJobSeeking} label="Job-seeking detection — scan for active job-seeking signals" />
        </div>
      </Card>

      {/* Promotion Keywords */}
      <Card>
        <CardHeader>
          <CardTitle>Promotion Keywords</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap gap-2 mb-3">
          {promotionKeywords.map((kw) => (
            <Badge key={kw} className="bg-orange-50 text-orange-700 border border-orange-200 pr-1">
              {kw}
              <button
                onClick={() => setPromotionKeywords(promotionKeywords.filter((k) => k !== kw))}
                className="ml-1 hover:text-orange-900"
              >
                <X size={10} />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Add keyword…"
            value={newPromoKw}
            onChange={(e) => setNewPromoKw(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newPromoKw.trim()) {
                setPromotionKeywords([...promotionKeywords, newPromoKw.trim()]);
                setNewPromoKw("");
              }
            }}
          />
          <Button
            variant="outline"
            onClick={() => {
              if (newPromoKw.trim()) {
                setPromotionKeywords([...promotionKeywords, newPromoKw.trim()]);
                setNewPromoKw("");
              }
            }}
          >
            <Plus size={14} /> Add
          </Button>
        </div>
      </Card>

      {/* Job-Seeking Keywords */}
      <Card>
        <CardHeader>
          <CardTitle>Job-Seeking Keywords</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap gap-2 mb-3">
          {jobSeekingKeywords.map((kw) => (
            <Badge key={kw} className="bg-yellow-50 text-yellow-700 border border-yellow-200 pr-1">
              {kw}
              <button
                onClick={() => setJobSeekingKeywords(jobSeekingKeywords.filter((k) => k !== kw))}
                className="ml-1 hover:text-yellow-900"
              >
                <X size={10} />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Add keyword…"
            value={newJobKw}
            onChange={(e) => setNewJobKw(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newJobKw.trim()) {
                setJobSeekingKeywords([...jobSeekingKeywords, newJobKw.trim()]);
                setNewJobKw("");
              }
            }}
          />
          <Button
            variant="outline"
            onClick={() => {
              if (newJobKw.trim()) {
                setJobSeekingKeywords([...jobSeekingKeywords, newJobKw.trim()]);
                setNewJobKw("");
              }
            }}
          >
            <Plus size={14} /> Add
          </Button>
        </div>
      </Card>

      {/* Email Config */}
      <Card>
        <CardHeader>
          <CardTitle>Email Notifications</CardTitle>
        </CardHeader>
        <div className="space-y-4">
          <Toggle value={emailOnViolation} onChange={setEmailOnViolation} label="Send alert email on each violation detected" />
          <Toggle value={emailFinalReport} onChange={setEmailFinalReport} label="Send final report email when run completes" />

          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Recipients</p>
            <div className="flex flex-wrap gap-2 mb-2">
              {emailRecipients.map((email) => (
                <Badge key={email} className="bg-blue-50 text-blue-700 border border-blue-200 pr-1">
                  {email}
                  <button
                    onClick={() => setEmailRecipients(emailRecipients.filter((e) => e !== email))}
                    className="ml-1 hover:text-blue-900"
                  >
                    <X size={10} />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add email address…"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newEmail.trim()) {
                    setEmailRecipients([...emailRecipients, newEmail.trim()]);
                    setNewEmail("");
                  }
                }}
              />
              <Button
                variant="outline"
                onClick={() => {
                  if (newEmail.trim()) {
                    setEmailRecipients([...emailRecipients, newEmail.trim()]);
                    setNewEmail("");
                  }
                }}
              >
                <Plus size={14} /> Add
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Scheduled Runs</CardTitle>
        </CardHeader>
        <div className="space-y-4">
          <Toggle value={scheduleEnabled} onChange={setScheduleEnabled} label="Enable automatic scheduled compliance runs" />
          <div>
            <Input
              label="Cron Expression"
              placeholder="0 9 1 * *"
              value={scheduleCron}
              onChange={(e) => setScheduleCron(e.target.value)}
              disabled={!scheduleEnabled}
            />
            <p className="text-xs text-slate-400 mt-1">
              Default: <code className="bg-slate-100 px-1 rounded">0 9 1 * *</code> = 1st of each month at 9:00 AM IST
            </p>
          </div>
        </div>
      </Card>

      <div className="pb-8">
        <Button onClick={handleSave} loading={saving} size="lg">
          {saved ? <><Check size={15} /> Changes Saved!</> : <><Save size={15} /> Save All Settings</>}
        </Button>
      </div>
    </div>
  );
}
