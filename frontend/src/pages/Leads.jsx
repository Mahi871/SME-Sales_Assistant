import { useMemo, useState } from "react";
import { useSearch } from "wouter";
import { Search, X } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LeadActions } from "@/components/leads/LeadActions";
import { LeadCard } from "@/components/leads/LeadCard";
import { Select } from "@/components/ui/select";
import { useLeads } from "@/lib/api";
import { cn } from "@/lib/utils";

const ALL = "all";

const SORTS = [
  { value: "score", label: "Propensity Score" },
  { value: "priority", label: "Priority Rank" },
  { value: "name", label: "Company Name" },
  { value: "location", label: "Geography" },
  { value: "industry", label: "Industry" },
  { value: "product", label: "Product Fit" },
];

export default function Leads() {
  const params = new URLSearchParams(useSearch());
  const { data: leads = [], isLoading } = useLeads();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [searchOpen, setSearchOpen] = useState(!!params.get("q"));
  const [status, setStatus] = useState(params.get("status") ?? ALL);
  const [intent, setIntent] = useState(params.get("intent") ?? ALL);
  const [region, setRegion] = useState(params.get("region") ?? ALL);
  const [size, setSize] = useState(params.get("size") ?? ALL);
  const [industry, setIndustry] = useState(params.get("industry") ?? ALL);
  const [sort, setSort] = useState("score");
  const city = (loc) => loc.split(",")[0].trim();
  const regions = useMemo(() => [...new Set(leads.map((l) => city(l.location)))].sort(), [leads]);
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const rows = leads.filter(
      (l) =>
        (!term || [l.companyName, l.contactName, l.industry, l.location].some((v) => v.toLowerCase().includes(term))) &&
        (status === ALL || l.status === status) &&
        (intent === ALL || l.intentLevel === intent) &&
        (region === ALL || l.location.toLowerCase().includes(region.toLowerCase())) &&
        (size === ALL || l.size === size) &&
        (industry === ALL || l.industry.toLowerCase() === industry.toLowerCase()),
    );
    const by = {
      score: (a, b) => b.propensityScore - a.propensityScore,
      priority: (a, b) => a.priorityRank - b.priorityRank,
      name: (a, b) => a.companyName.localeCompare(b.companyName),
      location: (a, b) => a.location.localeCompare(b.location),
      industry: (a, b) => a.industry.localeCompare(b.industry),
      product: (a, b) => a.productFit.localeCompare(b.productFit),
    };
    return [...rows].sort(by[sort]);
  }, [leads, q, status, intent, region, size, industry, sort]);
  return (
    <>
      <PageHeader title="Leads" subtitle="Manage and track your sales leads" actions={<LeadActions />} />
      <div className="p-6">
        <div className="flex items-center gap-6">
          <div className={cn("relative shrink-0 transition-all", searchOpen ? "w-72" : "w-[53px]")}>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search leads"
              className="absolute left-0 top-0 flex h-10 w-[53px] items-center justify-center text-slate-500"
            >
              <Search className="h-4 w-4" />
            </button>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => !q && setSearchOpen(false)}
              placeholder={searchOpen ? "Search leads..." : ""}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
              data-testid="input-search-leads"
            />
          </div>
          <Select
            className="flex-1"
            value={status}
            onValueChange={setStatus}
            aria-label="Status"
            options={[{ value: ALL, label: "All Statuses" }, "New", "In Progress", "Qualified", "Converted", "Lost"]}
          />
          <Select
            className="flex-1"
            value={intent}
            onValueChange={setIntent}
            aria-label="Intent"
            options={[
              { value: ALL, label: "All Intent Levels" },
              { value: "High", label: "High Intent" },
              { value: "Medium", label: "Medium Intent" },
              { value: "Low", label: "Low Intent" },
            ]}
          />
          <Select
            className="flex-1"
            value={region}
            onValueChange={setRegion}
            aria-label="Region"
            options={[{ value: ALL, label: "All Regions" }, ...regions]}
          />
          <Select
            className="flex-1"
            value={size}
            onValueChange={setSize}
            aria-label="Size"
            options={[{ value: ALL, label: "All Sizes" }, "Small", "Medium", "Large"]}
          />
          <Select className="flex-1" value={sort} onValueChange={setSort} aria-label="Sort" options={SORTS} />
        </div>

        <div className="mt-6 flex items-center gap-3">
          <p className="text-sm text-slate-500">
            Showing {filtered.length} of {leads.length} leads
          </p>
          {industry !== ALL && (
            <button
              onClick={() => setIndustry(ALL)}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
              Industry: {industry} <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="mt-6 space-y-4">
          {isLoading && <p className="text-sm text-slate-500">Loading leads…</p>}
          {filtered.map((l) => (
            <LeadCard key={l.id} lead={l} />
          ))}
          {!isLoading && filtered.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              No leads match these filters. Clear the search or reset a filter.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
