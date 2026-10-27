import { useEffect, useRef, useState } from "react";
import { Bell, Database, Download, Save, Shield, Trash2, Upload, User, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { queryClient, request, useSettings } from "@/lib/api";

const NOTIFS = [
  ["emailNotifications", "Email Notifications", "Receive email updates about your leads"],
  ["pushNotifications", "Push Notifications", "Get real-time alerts in your browser"],
  ["leadUpdates", "Lead Updates", "Notify when lead status changes"],
  ["aiInsightAlerts", "AI Insight Alerts", "Get notified about new AI insights"],
  ["weeklyReports", "Weekly Reports", "Receive weekly performance summaries"],
  ["dailyDigest", "Daily Digest", "Get daily activity summaries"],
];

const TIMEZONES = ["Europe/Berlin", "Europe/London", "Europe/Paris", "Europe/Madrid", "Europe/Amsterdam", "UTC"];

const field = "bg-slate-50";

const Section = ({ icon: Icon, title, children }) => (
  <Card className="p-6">
    <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
      <Icon className="h-5 w-5 text-[#E60000]" /> {title}
    </h2>
    <div className="mt-6">{children}</div>
  </Card>
);

const SaveBtn = ({ label, onClick }) => (
  <div className="mt-4 flex justify-end">
    <Button onClick={onClick}>
      <Save /> {label}
    </Button>
  </div>
);

const ToggleRow = ({ title, desc, checked, onChange }) => (
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-slate-900">{title}</p>
      <p className="text-sm text-slate-500">{desc}</p>
    </div>
    <Switch checked={checked} onCheckedChange={onChange} aria-label={title} />
  </div>
);

export default function SettingsPage() {
  const { data } = useSettings();
  const [s, setS] = useState(null);
  const [lastSync, setLastSync] = useState("Just now");
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef(null);
  useEffect(() => {
    if (data && !s) setS(structuredClone(data));
  }, [data, s]);
  if (!s) return <PageHeader title="Settings" subtitle="Customize your sales assistant experience" />;
  const upd = (k, patch) => setS({ ...s, [k]: { ...s[k], ...patch } });
  const save = async (section, label) => {
    try {
      await request("PUT", `/api/settings/${section}`, s[section]);
    } catch (err) {
      return toast({ title: `Could not save ${label.toLowerCase()}`, description: err.message, variant: "destructive" });
    }
    queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    if (section === "profile") queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    setLastSync("Just now");
    toast({ title: `${label} saved`, description: "Saved to the database." });
  };
  const exportData = async () => {
    const [leads, insights, tps] = await Promise.all(["/api/leads", "/api/insights", "/api/talking-points"].map((u) => request("GET", u)));
    const payload = { exportedAt: new Date().toISOString(), settings: s, leads, insights, talkingPoints: tps };
    let blob;
    if (s.data.exportFormat === "CSV") {
      const rows = leads;
      const keys = Object.keys(rows[0] ?? {});
      blob = new Blob([[keys.join(","), ...rows.map((r) => keys.map((k) => JSON.stringify(r[k] ?? "")).join(","))].join("\n")], {
        type: "text/csv",
      });
    } else {
      blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sales-assistant-export.${s.data.exportFormat === "CSV" ? "csv" : "json"}`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast({ title: "Export complete", description: `Downloaded ${s.data.exportFormat} file.` });
  };
  const importData = async (f) => {
    if (!f) return;
    try {
      const json = JSON.parse(await f.text());
      if (json.settings) {
        setS(json.settings);
        toast({ title: "Import complete", description: "Settings loaded from file — click a Save button to persist." });
      } else toast({ title: "Nothing to import", description: "File has no settings section.", variant: "destructive" });
    } catch {
      toast({ title: "Import failed", description: "File is not valid JSON.", variant: "destructive" });
    }
    if (fileRef.current) fileRef.current.value = "";
  };
  const clearLocal = () => {
    try {
      localStorage.removeItem("sidebar-collapsed");
      sessionStorage.clear();
    } catch {
      /* ignore */
    }
    queryClient.clear();
    setConfirmClear(false);
    toast({ title: "Local data cleared", description: "Browser-stored preferences were removed. Server data is unaffected." });
  };
  return (
    <>
      <PageHeader title="Settings" subtitle="Customize your sales assistant experience" />
      <div className="space-y-6 p-6">
        <Section icon={User} title="User Profile">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              ["fullName", "Full Name"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["department", "Department"],
              ["territory", "Territory"],
            ].map(([k, l]) => (
              <div key={k} className="grid gap-2">
                <Label htmlFor={k}>{l}</Label>
                <Input id={k} className={field} value={s.profile[k]} onChange={(e) => upd("profile", { [k]: e.target.value })} />
              </div>
            ))}
            <div className="grid gap-2">
              <Label>Timezone</Label>
              <Select
                triggerClassName={field}
                value={s.profile.timezone}
                onValueChange={(v) => upd("profile", { timezone: v })}
                options={TIMEZONES}
              />
            </div>
          </div>
          <SaveBtn label="Save Profile" onClick={() => save("profile", "Profile")} />
        </Section>

        <Section icon={Bell} title="Notifications">
          <div className="space-y-6">
            {NOTIFS.map(([k, t, d]) => (
              <ToggleRow key={k} title={t} desc={d} checked={!!s.notifications[k]} onChange={(v) => upd("notifications", { [k]: v })} />
            ))}
          </div>
          <SaveBtn label="Save Notifications" onClick={() => save("notifications", "Notifications")} />
        </Section>

        <Section icon={Zap} title="AI Configuration">
          <ToggleRow
            title="Auto Lead Enrichment"
            desc="Automatically enrich new leads with AI"
            checked={s.ai.autoLeadEnrichment}
            onChange={(v) => upd("ai", { autoLeadEnrichment: v })}
          />
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Confidence Threshold (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                className={field}
                value={s.ai.confidenceThreshold}
                onChange={(e) => upd("ai", { confidenceThreshold: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-2">
              <Label>Max Insights per Lead</Label>
              <Input
                type="number"
                min={1}
                max={20}
                className={field}
                value={s.ai.maxInsightsPerLead}
                onChange={(e) => upd("ai", { maxInsightsPerLead: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-2">
              <Label>Preferred Language</Label>
              <Select
                triggerClassName={field}
                value={s.ai.preferredLanguage}
                onValueChange={(v) => upd("ai", { preferredLanguage: v })}
                options={["English", "German", "French", "Spanish"]}
              />
            </div>
            <div className="grid gap-2">
              <Label>Tone of Voice</Label>
              <Select
                triggerClassName={field}
                value={s.ai.toneOfVoice}
                onValueChange={(v) => upd("ai", { toneOfVoice: v })}
                options={["Professional", "Friendly", "Direct", "Consultative"]}
              />
            </div>
          </div>
          <SaveBtn label="Save AI Settings" onClick={() => save("ai", "AI settings")} />
        </Section>

        <Section icon={Database} title="Data Management">
          <ToggleRow
            title="Auto Sync"
            desc="Automatically sync data with CRM"
            checked={s.data.autoSync}
            onChange={(v) => upd("data", { autoSync: v })}
          />
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="grid gap-2">
              <Label>Data Retention (days)</Label>
              <Input
                type="number"
                className={field}
                value={s.data.retentionDays}
                onChange={(e) => upd("data", { retentionDays: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-2">
              <Label>Export Format</Label>
              <Select
                triggerClassName={field}
                value={s.data.exportFormat}
                onValueChange={(v) => upd("data", { exportFormat: v })}
                options={["JSON", "CSV"]}
              />
            </div>
            <div className="grid gap-2">
              <Label>Backup Frequency</Label>
              <Select
                triggerClassName={field}
                value={s.data.backupFrequency}
                onValueChange={(v) => upd("data", { backupFrequency: v })}
                options={["Daily", "Weekly", "Monthly"]}
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-200 pt-4">
            <Button variant="outline" onClick={exportData}>
              <Download /> Export Data
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload /> Import Data
            </Button>
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={(e) => importData(e.target.files?.[0])} />
            <Button className="bg-red-500 hover:bg-red-600" onClick={() => setConfirmClear(true)}>
              <Trash2 /> Clear Local Data
            </Button>
          </div>
          <SaveBtn label="Save Data Settings" onClick={() => save("data", "Data settings")} />
        </Section>

        <Section icon={Shield} title="System Information">
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 text-sm md:grid-cols-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Version</span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold">v1.0.0</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Environment</span>
              <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">Database connected</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">API Status</span>
              <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Last Sync</span>
              <span className="font-medium">{lastSync}</span>
            </div>
          </div>
        </Section>
      </div>

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear local data?</DialogTitle>
            <DialogDescription>
              This removes display preferences kept in this browser (sidebar state) and reloads data from the server. Leads and settings on
              the server are not affected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>
              Cancel
            </Button>
            <Button onClick={clearLocal}>
              <Trash2 /> Clear
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
