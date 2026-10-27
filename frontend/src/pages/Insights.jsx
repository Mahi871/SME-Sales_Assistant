import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Building2, Calendar, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { useInsights } from "@/lib/api";
import { cn, formatDate } from "@/lib/utils";

export const INSIGHT_TYPES = [
  { value: "expansion", label: "expansion", variant: "orange" },
  { value: "digital_transformation", label: "digital transformation", variant: "cyan" },
  { value: "technology_adoption", label: "technology adoption", variant: "default" },
  { value: "market_opportunity", label: "market opportunity", variant: "emerald" },
];

const meta = (t) => INSIGHT_TYPES.find((x) => x.value === t);

export default function Insights() {
  const { data: insights = [], isLoading } = useInsights();
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const rows = useMemo(() => {
    const t = q.toLowerCase();
    return insights
      .filter(
        (i) => (!t || i.title.toLowerCase().includes(t) || i.description.toLowerCase().includes(t)) && (type === "all" || i.type === type),
      )
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }, [insights, q, type]);
  return (
    <>
      <PageHeader title="AI Insights" subtitle="Discover actionable sales opportunities and market intelligence" />
      <div className="p-6">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search insights by title or description..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
              data-testid="input-search-insights"
            />
          </div>
          <Select
            className="w-48"
            value={type}
            onValueChange={setType}
            options={[
              { value: "all", label: "All Types" },
              ...INSIGHT_TYPES.map((t) => ({ value: t.value, label: t.label.replace(/\b\w/g, (c) => c.toUpperCase()) })),
            ]}
          />
        </div>
        <p className="mt-6 text-sm text-slate-500">
          Showing {rows.length} of {insights.length} insights
        </p>

        <div className="mt-6 space-y-4">
          {isLoading && <p className="text-sm text-slate-500">Loading insights…</p>}
          {rows.map((i) => (
            <Card key={i.id} className="flex gap-4 p-6 transition-shadow hover:shadow-md" data-testid={`insight-${i.id}`}>
              <span className="w-7 shrink-0 text-2xl leading-8">{i.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold leading-7 text-slate-900">{i.title}</h3>
                  <Badge variant={meta(i.type).variant}>{meta(i.type).label}</Badge>
                </div>
                <p className="mt-2 text-base leading-6 text-slate-600">{i.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                  {i.leadId ? (
                    <Link href={`/leads/${i.leadId}`} className="flex items-center gap-1 hover:text-[#E60000]">
                      <Building2 className="h-4 w-4" />
                      {i.companyName}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Building2 className="h-4 w-4" />
                      {i.companyName}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(i.date)}
                  </span>
                  <span>Source: {i.source}</span>
                </div>
              </div>
              <div className="flex w-24 shrink-0 flex-col items-end text-right">
                <div className="w-full text-center">
                  <div className={cn("text-2xl font-bold leading-8", i.relevanceScore >= 80 ? "text-green-600" : "text-yellow-600")}>
                    {i.relevanceScore}
                  </div>
                  <div className="text-xs text-slate-500">Relevance</div>
                </div>
                {i.actionable && (
                  <Badge variant="green" className="mt-2">
                    Actionable
                  </Badge>
                )}
              </div>
            </Card>
          ))}
          {!isLoading && rows.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No insights match your search.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
