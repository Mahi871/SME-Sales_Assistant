import { useState } from "react";
import { Activity, AlertCircle, BarChart3, CheckCircle2, Eye, Target, TrendingUp, Users, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useInsights, useLeads, useTalkingPoints } from "@/lib/api";
import { cn } from "@/lib/utils";

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

function Kpi({ title, icon: Icon, value, sub, right, bar }) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-900">{title}</p>
        <Icon className="h-4 w-4 text-slate-500" />
      </div>
      <p className="mt-2 text-2xl font-bold leading-8 text-slate-900">{value}</p>
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{sub}</p>
        {right}
      </div>
      {bar !== undefined && (
        <div className="mt-2 h-1 w-full rounded-full bg-slate-100">
          <div className="h-1 rounded-full bg-[#E60000]" style={{ width: `${bar}%` }} />
        </div>
      )}
    </Card>
  );
}

const CountPill = ({ n, className }) => (
  <span
    className={cn(
      "inline-flex h-5 min-w-[28px] items-center justify-center rounded-full border border-slate-200 px-2 text-xs font-semibold",
      className,
    )}
  >
    {n}
  </span>
);

const Bar = ({ value, color }) => (
  <div className="h-1.5 w-16 rounded-full bg-slate-200">
    <div className={cn("h-1.5 rounded-full", color)} style={{ width: `${value}%` }} />
  </div>
);

export default function Analytics() {
  const [period, setPeriod] = useState("weekly");
  const { data: leads = [] } = useLeads();
  const { data: insights = [] } = useInsights();
  const { data: tps = [] } = useTalkingPoints();
  const total = leads.length;
  const by = (s) => leads.filter((l) => l.status === s).length;
  const qualified = by("Qualified"),
    converted = by("Converted"),
    inProgress = by("In Progress"),
    fresh = by("New");
  const active = fresh + inProgress;
  const qualRate = pct(qualified, total),
    convRate = pct(converted, total);
  const avgScore = total ? Math.round(leads.reduce((s, l) => s + l.propensityScore, 0) / total) : 0;
  const intent = (i) => leads.filter((l) => l.intentLevel === i).length;
  const high = intent("High"),
    med = intent("Medium"),
    low = intent("Low");
  const used = tps.filter((t) => t.used).length;
  const usage = pct(used, tps.length);
  const actionable = insights.filter((i) => i.actionable).length;
  const minutesSaved = insights.length * 30;
  const avgRel = insights.length ? Math.round(insights.reduce((s, i) => s + i.relevanceScore, 0) / insights.length) : 0;
  return (
    <>
      <PageHeader title="Analytics & Insights" subtitle="Track performance and measure your sales success" />
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Performance Overview</h2>
          <Select
            className="w-48"
            value={period}
            onValueChange={setPeriod}
            options={[
              { value: "daily", label: "Daily" },
              { value: "weekly", label: "Weekly" },
              { value: "monthly", label: "Monthly" },
              { value: "quarterly", label: "Quarterly" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          <Kpi
            title="Total Leads"
            icon={Users}
            value={total}
            sub="Active pipeline"
            right={<span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold">{active} active</span>}
          />
          <Kpi
            title="Qualification Rate"
            icon={CheckCircle2}
            value={`${qualRate}%`}
            sub={`${qualified} qualified`}
            bar={qualRate}
            right={qualRate < 60 ? <AlertCircle className="h-4 w-4 text-[#E60000]" /> : undefined}
          />
          <Kpi
            title="Conversion Rate"
            icon={Target}
            value={`${convRate}%`}
            sub={`${converted} converted`}
            bar={convRate}
            right={convRate < 15 ? <AlertCircle className="h-4 w-4 text-[#E60000]" /> : undefined}
          />
          <Kpi
            title="Avg. Lead Score"
            icon={BarChart3}
            value={avgScore}
            sub="Propensity score"
            right={
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-semibold text-white",
                  avgScore >= 70 ? "bg-[#E60000]" : "bg-slate-500",
                )}
              >
                {avgScore >= 70 ? "High" : "Medium"}
              </span>
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Lead Pipeline</h3>
              <Activity className="h-5 w-5 text-[#E60000]" />
            </div>
            <div className="mt-4 space-y-4 text-sm">
              {[
                ["New", fresh, "bg-blue-500"],
                ["In Progress", inProgress, "bg-yellow-500"],
                ["Qualified", qualified, "bg-green-500"],
                ["Converted", converted, "bg-green-600"],
              ].map(([l, n, c]) => (
                <div key={l} className="flex items-center justify-between">
                  <span className="text-slate-600">{l}</span>
                  <div className="flex items-center gap-2">
                    <CountPill n={n} className={l === "Converted" ? "border-green-200 bg-green-50 text-green-700" : ""} />
                    <Bar value={pct(n, total)} color={c} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Intent Analysis</h3>
              <Eye className="h-5 w-5 text-[#E60000]" />
            </div>
            <div className="mt-4 space-y-4 text-sm">
              {[
                ["High Intent", high, "border-red-100 bg-red-100 text-red-700", "text-green-600"],
                ["Medium Intent", med, "", "text-yellow-600"],
                ["Low Intent", low, "", "text-slate-600"],
              ].map(([l, n, pill, tc]) => (
                <div key={l} className="flex items-center justify-between">
                  <span className="text-slate-600">{l}</span>
                  <div className="flex items-center gap-2">
                    <CountPill n={n} className={pill} />
                    <span className={cn("w-9 text-right text-xs", tc)}>{pct(n, total)}%</span>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="font-medium text-slate-900">Hot Prospects</span>
                <span className="font-semibold text-yellow-600">{high + med} leads</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Content & AI Performance</h3>
              <Zap className="h-5 w-5 text-[#E60000]" />
            </div>
            <div className="mt-4 space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Talking Points</span>
                <span className="font-semibold">{tps.length}</span>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Usage Rate</span>
                  <span className="flex items-center gap-1 text-[#E60000]">
                    {usage}% <AlertCircle className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-slate-100">
                  <div className="h-1.5 rounded-full bg-[#E60000]" style={{ width: `${usage}%` }} />
                </div>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-4">
                <span className="text-slate-600">AI Insights</span>
                <span className="font-semibold">{insights.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Actionable Rate</span>
                <span className="flex items-center gap-1 text-green-600">
                  {pct(actionable, insights.length)}% <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Time Saved</span>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">{minutesSaved}min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Avg. Relevance</span>
                <span className="font-semibold">{avgRel}/100</span>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
            <TrendingUp className="h-5 w-5 text-[#E60000]" /> Performance Summary
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[
              [`${convRate}%`, "Conversion Rate", "Industry avg: 15-25%", "border-green-200 bg-green-50 text-green-600"],
              [`${qualRate}%`, "Qualification Rate", "Target: 60%+", "border-blue-200 bg-blue-50 text-blue-600"],
              [avgScore, "Avg. Lead Score", "Out of 100", "border-purple-200 bg-purple-50 text-purple-600"],
              [minutesSaved, "Minutes Saved", "By AI insights", "border-orange-200 bg-orange-50 text-orange-600"],
            ].map(([v, l, s, c]) => (
              <div key={l} className={cn("rounded-lg border p-4 text-center", c)}>
                <div className="text-2xl font-bold">{v}</div>
                <div className="text-sm font-medium">{l}</div>
                <div className="mt-1 text-xs opacity-80">{s}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 border-t border-slate-200 pt-6 text-center">
            <div>
              <div className="text-lg font-semibold">{total}</div>
              <div className="text-sm text-slate-600">Total Leads</div>
            </div>
            <div>
              <div className="text-lg font-semibold">{actionable}</div>
              <div className="text-sm text-slate-600">Actionable Insights</div>
            </div>
            <div>
              <div className="text-lg font-semibold">{used}</div>
              <div className="text-sm text-slate-600">Content Used</div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
