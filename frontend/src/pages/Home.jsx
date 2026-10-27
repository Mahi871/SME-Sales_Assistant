import { useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Activity,
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  Clock,
  Database,
  DollarSign,
  Eye,
  Percent,
  Send,
  Target,
  TrendingUp,
  Upload,
  UserCheck,
  Users,
  Zap,
  Loader2,
  FileText,
  Mail,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LeadActions } from "@/components/leads/LeadActions";
import { LeadCard } from "@/components/leads/LeadCard";
import { StatCard } from "@/components/common/StatCard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { request, useDashboardStats, useInsights, useLeads, useOpportunities } from "@/lib/api";
import { cn, formatEuro } from "@/lib/utils";

const SUGGESTIONS = [
  "Show me mid-sized tech companies in Germany",
  "Find healthcare companies in Munich",
  "Show qualified leads with high intent",
  "Find manufacturing companies in Frankfurt",
];

const DATA_SOURCES = ["All Sources", "Internal Lead Database", "Salesforce CRM", "LinkedIn Sales Navigator"];

function WorkflowAssistant() {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [source, setSource] = useState(DATA_SOURCES[0]);
  const [menu, setMenu] = useState(false);
  const fileRef = useRef(null);
  const [, navigate] = useLocation();
  const ask = async (q) => {
    if (!q.trim()) return;
    setBusy(true);
    try {
      const r = await request("POST", "/api/assistant/workflow", { query: q });
      setAnswer({ q, ...r });
    } finally {
      setBusy(false);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    ask(query);
  };
  const leadsUrl = () => "/leads?" + new URLSearchParams(answer?.filters ?? {}).toString();
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-4">
        <Brain className="h-5 w-5 text-[#E60000]" strokeWidth={2} />
        <div className="ml-3">
          <h2 className="text-lg font-semibold leading-7 text-slate-900">AI Workflow Assistant</h2>
          <p className="text-sm text-slate-500">Get contextual guidance for your entire sales workflow</p>
        </div>
      </div>
      <div className="rounded-xl border border-slate-200 px-8 py-8 text-center">
        <h3 className="text-xl font-semibold leading-7 text-slate-900">How can I help you today?</h3>
        <p className="mt-2 text-base text-slate-500">Ask me anything about your leads, research, or sales strategies</p>

        <form onSubmit={submit} className="mx-auto mt-6 flex max-w-3xl items-center gap-3">
          <div className="relative flex-1">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., 'Show me mid-sized tech companies in Germany' or 'Research TechCorp and generate talking points'"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-6 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
              data-testid="input-workflow-query"
            />
          </div>
          <Button type="submit" size="icon" disabled={busy} aria-label="Send">
            {busy ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
          <Button type="button" size="icon" variant="secondary" aria-label="Upload lead file" onClick={() => fileRef.current?.click()}>
            <Upload />
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) toast({ title: "File selected", description: `${f.name} — open Generate Prospects to process it.` });
            }}
          />
          <div className="relative">
            <Button type="button" variant="secondary" className="px-3" onClick={() => setMenu((m) => !m)} aria-label="Choose data source">
              <Database /> <ChevronDown />
            </Button>
            {menu && (
              <div className="absolute right-0 z-20 mt-1 w-56 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-md">
                {DATA_SOURCES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSource(s);
                      setMenu(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-3 py-1.5 text-sm hover:bg-slate-100",
                      s === source && "font-medium",
                    )}
                  >
                    {s} {s === source && <CheckCircle2 className="h-4 w-4 text-[#E60000]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </form>

        <div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => {
                setQuery(s);
                ask(s);
              }}
              className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-200"
            >
              {s}
            </button>
          ))}
        </div>
        <Button className="mt-4" onClick={() => navigate("/generate-prospects")}>
          <Zap /> Generate similar prospects
        </Button>

        {answer && (
          <div className="mx-auto mt-6 max-w-3xl rounded-lg border border-red-100 bg-red-50/50 p-4 text-left">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">You asked: {answer.q}</p>
            <p className="mt-2 text-sm text-slate-800">{answer.reply}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Source: {source} · simulated assistant</span>
              <Button size="sm" onClick={() => navigate(leadsUrl())}>
                View matching leads <ArrowRight />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

const GUIDANCE = [
  {
    tone: "border-red-200 bg-red-50",
    iconBg: "bg-red-100 text-red-600",
    icon: Target,
    title: "3 High-Priority Actions",
    text: "Follow up with Ambulante Pflege MARA NF, review proposal for Aktiv-Märkte, schedule demo with Anush GmbH",
    when: "Next 2 hours",
    cta: "View Action Plan",
    href: "/leads",
  },
  {
    tone: "border-orange-200 bg-orange-50",
    iconBg: "bg-orange-100 text-orange-600",
    icon: TrendingUp,
    title: "Pipeline Acceleration",
    text: "5 leads are showing buying signals - average deal size $45K",
    when: "Today",
    cta: "Review Opportunities",
    href: "/sales-deals",
  },
  {
    tone: "border-blue-200 bg-blue-50",
    iconBg: "bg-blue-100 text-blue-600",
    icon: Brain,
    title: "AI Recommendation",
    text: "Best time to call prospects in GMT timezone",
    when: "Now",
    cta: "Get Guidance",
    href: "/personalized",
  },
];

function WorkflowGuidance() {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Zap className="h-5 w-5 text-[#E60000]" /> AI Workflow Guidance
        </h2>
        <Badge variant="green" className="font-medium">
          <Activity className="h-3 w-3" /> Active
        </Badge>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {GUIDANCE.map((g) => (
          <div key={g.title} className={cn("flex gap-3 rounded-lg border p-4", g.tone)}>
            <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", g.iconBg)}>
              <g.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-slate-900">{g.title}</h3>
              <p className="mt-1 text-xs leading-4 text-slate-600">{g.text}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-900">
                  <Clock className="h-3 w-3" /> {g.when}
                </span>
                <Link href={g.href} className="inline-flex items-center gap-2 px-3 text-xs font-medium text-slate-900 hover:underline">
                  {g.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function OverviewTab() {
  const { data: leads = [] } = useLeads();
  const { data: insights = [] } = useInsights();
  const top = [...leads]
    .filter((l) => l.intentLevel === "High")
    .sort((a, b) => b.propensityScore - a.propensityScore)
    .slice(0, 3);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="p-6 lg:col-span-2">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Top Qualified Leads</h2>
          <Link href="/leads" className="px-4 text-sm font-medium text-[#E60000] hover:underline">
            View All
          </Link>
        </div>
        <div className="space-y-4">
          {top.map((l) => (
            <LeadCard key={l.id} lead={l} />
          ))}
        </div>
      </Card>
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">AI Insights</h2>
        <div className="space-y-5">
          {insights.slice(0, 4).map((i) => (
            <Link key={i.id} href="/insights" className="flex gap-3 hover:opacity-80">
              <span className="text-base leading-6">{i.icon}</span>
              <div>
                <p className="text-sm leading-5 text-slate-900">{i.description}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(i.date).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}

function LeadsTab() {
  const { data: leads = [] } = useLeads();
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">All Leads ({leads.length})</h2>
        <Link href="/leads" className="text-sm font-medium text-[#E60000] hover:underline">
          Open Leads workspace
        </Link>
      </div>
      <div className="space-y-3">
        {leads.map((l) => (
          <LeadCard key={l.id} lead={l} />
        ))}
      </div>
    </Card>
  );
}

function DealsTab() {
  const { data: opps = [] } = useOpportunities();
  const weighted = opps.reduce((s, o) => s + (o.value * o.probability) / 100, 0);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="p-6">
        <h2 className="text-lg font-semibold">Pipeline Snapshot</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Weighted pipeline</dt>
            <dd className="font-semibold">{formatEuro(Math.round(weighted * 10) / 10)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Open opportunities</dt>
            <dd className="font-semibold">{opps.length}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Avg. probability</dt>
            <dd className="font-semibold">{opps.length ? Math.round(opps.reduce((s, o) => s + o.probability, 0) / opps.length) : 0}%</dd>
          </div>
        </dl>
        <div className="mt-6 grid gap-2">
          <Button asChild>
            <Link href="/sales-deals">
              <DollarSign /> Open Sales Opportunities
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sales-outreach">
              <Mail /> Sales Outreach Center
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sales-materials">
              <FileText /> Sales Materials
            </Link>
          </Button>
        </div>
      </Card>
      <Card className="p-6 lg:col-span-2">
        <h2 className="mb-4 text-lg font-semibold">Top Opportunities</h2>
        <div className="divide-y divide-slate-100">
          {opps.slice(0, 5).map((o) => (
            <div key={o.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium">{o.company}</p>
                <p className="text-xs text-slate-500">
                  {o.product} · {o.stage}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{formatEuro(o.value)}</p>
                <p className="text-xs text-slate-500">{o.probability}% probability</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function Home() {
  const { data: s } = useDashboardStats();
  return (
    <>
      <PageHeader
        title="Seller Workflow 360°"
        subtitle="Your complete sales command center with AI-powered guidance"
        actions={<LeadActions />}
      />
      <div className="space-y-6 p-6">
        <WorkflowAssistant />
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-5">
          <StatCard label="Leads Allocated" value={34} change="+17%" period="week" icon={UserCheck} />
          <StatCard
            label="Leads in Progress"
            value={s?.leadsInProgress.value ?? 23}
            change={s?.leadsInProgress.change ?? "+15%"}
            period="week"
            icon={Clock}
          />
          <StatCard
            label="Qualified Leads"
            value={s?.qualifiedLeads.value ?? 47}
            change={s?.qualifiedLeads.change ?? "+9%"}
            period="week"
            icon={CheckCircle2}
          />
          <StatCard
            label="Outreach Plans"
            value={s?.outreachPlans.value ?? 15}
            change={s?.outreachPlans.change ?? "+25%"}
            period="week"
            icon={Send}
          />
          <StatCard
            label="Conversion Rate"
            value={s?.conversionRate.value ?? "32%"}
            change={s?.conversionRate.change ?? "+7%"}
            period="month"
            icon={Percent}
          />
        </div>
        <WorkflowGuidance />
        <Tabs defaultValue="overview">
          <TabsList className="grid h-10 w-full grid-cols-3">
            <TabsTrigger value="overview">
              <Eye /> Overview
            </TabsTrigger>
            <TabsTrigger value="leads">
              <Users /> Leads
            </TabsTrigger>
            <TabsTrigger value="deals">
              <DollarSign /> Deals
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-6">
            <OverviewTab />
          </TabsContent>
          <TabsContent value="leads" className="mt-6">
            <LeadsTab />
          </TabsContent>
          <TabsContent value="deals" className="mt-6">
            <DealsTab />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
