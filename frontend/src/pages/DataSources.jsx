import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Database,
  Download,
  Globe,
  RefreshCw,
  Search,
  Settings,
  Upload,
  XCircle,
} from "lucide-react";
import { PageTitle } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { queryClient, request, useDataSources, useSaveSettings, useSettings } from "@/lib/api";
import { cn } from "@/lib/utils";

const ICON = { building: Building2, globe: Globe, database: Database, download: Download };

const STATUS = {
  connected: { label: "Connected", icon: CheckCircle2, cls: "border-green-200 bg-green-100 text-green-800", border: "border-l-green-500" },
  syncing: { label: "Syncing", icon: RefreshCw, cls: "border-blue-200 bg-blue-100 text-blue-800", border: "border-l-blue-500" },
  error: { label: "Error", icon: AlertCircle, cls: "border-red-200 bg-red-100 text-red-800", border: "border-l-red-500" },
  disconnected: { label: "Disconnected", icon: XCircle, cls: "border-slate-200 bg-slate-100 text-slate-800", border: "border-l-slate-400" },
};

const qualityColor = (q) => (q >= 90 ? "bg-green-500" : q >= 70 ? "bg-yellow-500" : "bg-red-500");

const refresh = () => queryClient.invalidateQueries({ queryKey: ["/api/data-sources"] });

function SourceCard({ ds, onSettings }) {
  const st = STATUS[ds.status];
  const Icon = ICON[ds.icon];
  const canSync = ds.enabled && ds.status === "connected";
  const sync = async () => {
    try {
      await request("POST", `/api/data-sources/${ds.id}/sync`);
      toast({ title: `Syncing ${ds.name}`, description: "Simulated sync started." });
    } catch (e) {
      toast({ title: "Sync failed", description: e.message, variant: "destructive" });
    }
    refresh();
  };
  const toggle = async (enabled) => {
    await request("PATCH", `/api/data-sources/${ds.id}`, {
      enabled,
      status: enabled ? (ds.status === "error" ? "error" : "connected") : "disconnected",
    });
    refresh();
  };
  return (
    <Card className={cn("border-l-4 p-6", st.border)} data-testid={`source-${ds.id}`}>
      <div className="flex items-start justify-between">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Icon className="h-4 w-4" /> {ds.name}
        </h3>
        <Switch checked={ds.enabled} onCheckedChange={toggle} aria-label={`Toggle ${ds.name}`} />
      </div>
      <div className="mt-1 flex gap-2">
        <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", st.cls)}>
          <st.icon className={cn("h-3.5 w-3.5", ds.status === "syncing" && "animate-spin")} /> {st.label}
        </span>
        <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-900">{ds.type}</span>
      </div>
      <p className="mt-4 text-sm text-slate-600">{ds.description}</p>
      <div className="mt-3 flex justify-between text-xs text-slate-600">
        <span>Data Quality</span>
        <span className="font-medium text-slate-900">{ds.quality}%</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-200">
        <div className={cn("h-2 rounded-full", qualityColor(ds.quality))} style={{ width: `${ds.quality}%` }} />
      </div>
      <div className="mt-4 grid grid-cols-2 text-xs">
        <div>
          <p className="text-slate-600">Records:</p>
          <p className="font-medium text-slate-900">{ds.records.toLocaleString("en-US")}</p>
        </div>
        <div>
          <p className="text-slate-600">Sync:</p>
          <p className="font-medium text-slate-900">{ds.frequency}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {ds.dataTypes.slice(0, 2).map((t) => (
          <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-900">
            {t}
          </span>
        ))}
        {ds.dataTypes.length > 2 && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-900">
            +{ds.dataTypes.length - 2} more
          </span>
        )}
      </div>
      <div className="mt-4 flex gap-2">
        <Button variant="outline" size="sm" className="flex-1" disabled={!canSync} onClick={sync}>
          <RefreshCw /> Sync
        </Button>
        <Button variant="outline" size="sm" className="w-[42px] px-0" onClick={onSettings} aria-label="Source settings">
          <Settings />
        </Button>
      </div>
    </Card>
  );
}

export default function DataSources() {
  const { data: sources = [] } = useDataSources();
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [edit, setEdit] = useState(null);
  const [adding, setAdding] = useState(false);
  const { data: settings } = useSettings();
  const saveGlobal = useSaveSettings("dataSources");
  const [global, setGlobal] = useState({ autoSync: true, notifyErrors: true, frequency: "Hourly", retention: "365" });
  useEffect(() => {
    if (settings?.dataSources) setGlobal((g) => ({ ...g, ...settings.dataSources }));
  }, [settings]);
  const rows = sources.filter((s) => (!q || s.name.toLowerCase().includes(q.toLowerCase())) && (type === "all" || s.type === type));
  const syncAll = async () => {
    const eligible = sources.filter((s) => s.enabled && s.status === "connected");
    await Promise.all(eligible.map((s) => request("POST", `/api/data-sources/${s.id}/sync`).catch(() => null)));
    refresh();
    toast({ title: "Sync All started", description: `${eligible.length} connected sources syncing (simulated).` });
  };
  const saveEdit = async (e) => {
    e.preventDefault();
    if (!edit) return;
    const f = new FormData(e.currentTarget);
    await request("PATCH", `/api/data-sources/${edit.id}`, { frequency: f.get("frequency"), description: f.get("description") });
    refresh();
    setEdit(null);
    toast({ title: "Source settings saved" });
  };
  const healthy = sources.filter((s) => s.status === "connected" || s.status === "syncing").length;
  const totalRecords = sources.reduce((s, d) => s + d.records, 0);
  const avgQuality = sources.length
    ? Math.round(
        sources.filter((s) => s.quality > 0).reduce((s, d) => s + d.quality, 0) / Math.max(1, sources.filter((s) => s.quality > 0).length),
      )
    : 0;
  return (
    <div className="p-6">
      <PageTitle
        title="Data Source Management"
        subtitle="Configure and monitor your sales data sources"
        actions={
          <>
            <Button variant="outline" onClick={syncAll}>
              <RefreshCw /> Sync All
            </Button>
            <Button onClick={() => setAdding(true)}>
              <Upload /> Add Source
            </Button>
          </>
        }
      />

      <Tabs defaultValue="sources">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="sources">Data Sources</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="sources" className="mt-2">
          <div className="flex items-center gap-4 py-2">
            <Search className="h-4 w-4 text-slate-500" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search data sources..." className="w-64" />
            <Select
              className="w-48"
              value={type}
              onValueChange={setType}
              options={[{ value: "all", label: "All Types" }, "CRM", "Third-Party", "Database", "File"]}
            />
            <span className="flex items-center gap-2 text-sm text-slate-600">
              <Database className="h-4 w-4" /> {rows.length} sources
            </span>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((ds) => (
              <SourceCard key={ds.id} ds={ds} onSettings={() => setEdit(ds)} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="monitoring" className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-6 xl:grid-cols-4">
            {[
              ["Healthy Sources", `${healthy}/${sources.length}`, CheckCircle2, "text-green-600"],
              ["Total Records", totalRecords.toLocaleString("en-US"), Database, "text-slate-900"],
              ["Avg. Data Quality", `${avgQuality}%`, Activity, "text-blue-600"],
              ["Errors", String(sources.filter((s) => s.status === "error").length), AlertCircle, "text-red-600"],
            ].map(([l, v, I, c]) => {
              const Ico = I;
              return (
                <Card key={l} className="p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{l}</p>
                    <Ico className="h-4 w-4 text-slate-500" />
                  </div>
                  <p className={cn("mt-2 text-2xl font-bold", c)}>{v}</p>
                </Card>
              );
            })}
          </div>
          <Card className="p-6">
            <h2 className="text-lg font-semibold">Sync Activity</h2>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="py-2 font-medium">Source</th>
                  <th className="font-medium">Status</th>
                  <th className="font-medium">Last Sync</th>
                  <th className="font-medium">Frequency</th>
                  <th className="font-medium">Records</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((s) => {
                  const st = STATUS[s.status];
                  return (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">{s.name}</td>
                      <td>
                        <span
                          className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold", st.cls)}
                        >
                          <st.icon className="h-3 w-3" />
                          {st.label}
                        </span>
                      </td>
                      <td className="text-slate-600">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(s.lastSync).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                        </span>
                      </td>
                      <td>{s.frequency}</td>
                      <td>{s.records.toLocaleString("en-US")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-4 text-xs text-slate-500">Statuses are simulated and do not reflect real connector authentication.</p>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Card className="max-w-3xl space-y-6 p-6">
            <h2 className="text-lg font-semibold">Global Sync Settings</h2>
            <div className="flex items-center justify-between">
              <div>
                <Label>Automatic sync</Label>
                <p className="text-sm text-slate-500">Sync enabled sources on their schedule</p>
              </div>
              <Switch checked={global.autoSync} onCheckedChange={(v) => setGlobal({ ...global, autoSync: v })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Error notifications</Label>
                <p className="text-sm text-slate-500">Alert me when a source fails</p>
              </div>
              <Switch checked={global.notifyErrors} onCheckedChange={(v) => setGlobal({ ...global, notifyErrors: v })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-2 block">Default frequency</Label>
                <Select
                  value={global.frequency}
                  onValueChange={(v) => setGlobal({ ...global, frequency: v })}
                  options={["Realtime", "Hourly", "Daily", "Weekly"]}
                />
              </div>
              <div>
                <Label className="mb-2 block">Data retention (days)</Label>
                <Input type="number" value={global.retention} onChange={(e) => setGlobal({ ...global, retention: e.target.value })} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={() =>
                  saveGlobal.mutate(global, { onSuccess: () => toast({ title: "Settings saved", description: "Saved to your account." }) })
                }
              >
                Save Settings
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          {edit && (
            <form onSubmit={saveEdit} className="grid gap-4">
              <DialogHeader>
                <DialogTitle>{edit.name} settings</DialogTitle>
                <DialogDescription>Adjust sync cadence and description.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-2">
                <Label>Sync frequency</Label>
                <select name="frequency" defaultValue={edit.frequency} className="h-10 rounded-lg border border-slate-200 px-3 text-sm">
                  {["Realtime", "Hourly", "Daily", "Weekly"].map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label>Description</Label>
                <Input name="description" defaultValue={edit.description} />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEdit(null)}>
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Data Source</DialogTitle>
            <DialogDescription>Connector setup is simulated in this replica — no credentials are requested or stored.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            {["Pipedrive CRM", "Zoho CRM", "Google Sheets", "CSV Upload"].map((n) => (
              <button
                key={n}
                onClick={() => {
                  setAdding(false);
                  toast({ title: `${n} (simulated)`, description: "In a connected deployment this would start the authorisation flow." });
                }}
                className="rounded-lg border border-slate-200 p-4 text-left text-sm font-medium hover:border-[#E60000] hover:bg-red-50"
              >
                {n}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
