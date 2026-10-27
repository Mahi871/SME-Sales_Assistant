import { useMemo } from "react";
import { Link } from "wouter";
import { AlertCircle, Bell, Brain, Calendar, Clock, Settings, Star, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useLeads, useSaveSettings, useSettings } from "@/lib/api";
import { cn } from "@/lib/utils";

const DEFAULTS = {
  role: "Sales Representative",
  layout: "Detailed",
  style: "Professional",
  notif: { "Lead Updates": true, "Daily Digest": true, "Urgent Opportunities": true, "Competitor Alerts": false },
  start: "09:00",
  end: "17:00",
};

const HOURS = Array.from({ length: 15 }, (_, i) => `${String(i + 6).padStart(2, "0")}:00`);

const ROLE_SHORT = {
  "Sales Representative": "Sales Rep",
  "Sales Manager": "Sales Manager",
  "Account Executive": "Account Exec",
  "Business Development": "BizDev",
};

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Morning focus - Best time for prospecting calls";
  if (h < 17) return "Afternoon productivity - Good for follow-ups and emails";
  return "Evening wrap-up - Review today and plan tomorrow";
};

export default function Personalized() {
  const { data: leads = [] } = useLeads();
  const { data: settings } = useSettings();
  const save = useSaveSettings("hub");
  const prefs = { ...DEFAULTS, ...(settings?.hub ?? {}) };
  const setPrefs = (fn) => save.mutate(fn(prefs)); // stored per user in the database
  const set = (k, v) => setPrefs((p) => ({ ...p, [k]: v }));
  const cold = leads.filter((l) => l.status === "In Progress");
  const topIndustry = useMemo(() => {
    const counts = new Map();
    leads.forEach((l) => counts.set(l.industry, (counts.get(l.industry) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? ["Manufacturing", 0];
  }, [leads]);
  const industryLeads = leads.filter((l) => l.industry === topIndustry[0]);
  const recs = [
    {
      tone: "border-yellow-300 bg-yellow-100",
      text: "text-yellow-800",
      sub: "text-yellow-700",
      inner: "bg-yellow-50",
      icon: AlertCircle,
      iconColor: "text-orange-600",
      title: `${cold.length} Opportunities Going Cold`,
      conf: 85,
      desc: "These leads haven't been contacted in over a week and might lose interest",
      action: "Send re-engagement message or schedule a follow-up call",
      when: "Today",
      related: cold,
    },
    {
      tone: "border-green-300 bg-green-100",
      text: "text-green-800",
      sub: "text-green-700",
      inner: "bg-green-50",
      icon: TrendingUp,
      iconColor: "text-purple-600",
      title: `Strong Pipeline in ${topIndustry[0]}`,
      conf: 78,
      desc: `You have ${topIndustry[1]} leads in ${topIndustry[0]}. Consider developing specialized messaging for this sector.`,
      action: "Create industry-specific talking points and case studies",
      when: "This week",
      related: industryLeads,
    },
  ];
  const tiles = [
    [
      "Optimal Outreach Time",
      "Your leads are most responsive between 10-11 AM and 2-3 PM based on historical data.",
      "border-blue-200 bg-blue-50 text-blue-800",
      "text-blue-700",
    ],
    [
      "Top Performing Channel",
      "LinkedIn messages have 40% higher response rate for your industry focus.",
      "border-green-200 bg-green-50 text-green-800",
      "text-green-700",
    ],
    [
      "Content Suggestion",
      "Case studies about digital transformation are trending in your pipeline.",
      "border-purple-200 bg-purple-50 text-purple-800",
      "text-purple-700",
    ],
    [
      "Territory Insight",
      "London leads have 25% higher conversion rate than Manchester this month.",
      "border-orange-200 bg-orange-50 text-orange-800",
      "text-orange-700",
    ],
  ];
  return (
    <div className="p-6">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold leading-9 text-slate-900">Your Personalized Sales Hub</h1>
          <p className="mt-2 flex items-center gap-2 text-base text-slate-600">
            <Clock className="h-4 w-4" /> {greeting()}
          </p>
        </div>
        <span className="mt-3 rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-900">
          {ROLE_SHORT[prefs.role]}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
              <Brain className="h-5 w-5 text-[#E60000]" /> AI Personal Assistant
            </h2>
            <div className="mt-6 space-y-4">
              {recs.map((r) => (
                <div key={r.title} className={cn("rounded-lg border p-4", r.tone)}>
                  <div className="flex items-start justify-between">
                    <h3 className={cn("flex items-center gap-2 text-base font-medium", r.text)}>
                      <r.icon className={cn("h-4 w-4", r.iconColor)} /> {r.title}
                    </h3>
                    <div className="text-right">
                      <div className={cn("text-sm font-medium", r.text)}>{r.conf}%</div>
                      <div className="text-xs text-slate-500">confidence</div>
                    </div>
                  </div>
                  <p className={cn("mt-2 text-sm", r.sub)}>{r.desc}</p>
                  <div className={cn("mt-3 rounded border-l-4 border-blue-500 p-3", r.inner)}>
                    <p className={cn("text-sm font-medium", r.text)}>Recommended Action:</p>
                    <p className={cn("mt-1 text-sm", r.sub)}>{r.action}</p>
                    <p className="mt-1 text-xs text-slate-600">⏰ {r.when}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-slate-600">Related leads:</span>
                    {r.related.map((l) => (
                      <Link
                        key={l.id}
                        href={`/leads/${l.id}`}
                        className="rounded-full border border-slate-200/60 bg-white/40 px-2.5 py-0.5 text-xs font-semibold text-slate-900 hover:bg-white"
                      >
                        {l.companyName}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
              <Star className="h-5 w-5 text-yellow-500" /> Today's Smart Recommendations
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {tiles.map(([t, d, c, s]) => (
                <div key={t} className={cn("rounded-lg border p-4", c)}>
                  <h3 className="text-base font-medium">{t}</h3>
                  <p className={cn("mt-2 text-sm", s)}>{d}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
              <Settings className="h-5 w-5" /> Personalization
            </h2>
            <div className="mt-6 space-y-4">
              <div>
                <Label className="mb-2 block">Primary Role</Label>
                <Select value={prefs.role} onValueChange={(v) => set("role", v)} options={Object.keys(ROLE_SHORT)} />
              </div>
              <div>
                <Label className="mb-2 block">Dashboard Layout</Label>
                <Select value={prefs.layout} onValueChange={(v) => set("layout", v)} options={["Detailed", "Compact", "Visual"]} />
              </div>
              <div>
                <Label className="mb-2 block">AI Assistant Style</Label>
                <Select
                  value={prefs.style}
                  onValueChange={(v) => set("style", v)}
                  options={["Professional", "Casual", "Concise", "Detailed"]}
                />
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
              <Bell className="h-5 w-5" /> Notifications
            </h2>
            <div className="mt-6 space-y-4">
              {Object.entries(prefs.notif).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <Label>{k}</Label>
                  <Switch checked={v} onCheckedChange={(c) => set("notif", { ...prefs.notif, [k]: c })} />
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
              <Calendar className="h-5 w-5" /> Working Hours
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <div>
                <Label className="mb-2 block">Start</Label>
                <Select value={prefs.start} onValueChange={(v) => set("start", v)} options={HOURS} />
              </div>
              <div>
                <Label className="mb-2 block">End</Label>
                <Select value={prefs.end} onValueChange={(v) => set("end", v)} options={HOURS} />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
