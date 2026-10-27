import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Calculator, Calendar, DollarSign, Eye, Filter, Play, PlusCircle, Search, Target, TrendingUp } from "lucide-react";
import { PageTitle } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useCreateOpportunity, useLeads, useOpportunities } from "@/lib/api";
import { daysUntil, formatEuro } from "@/lib/utils";

const STAGES = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won"];

const PRODUCTS = ["Cloud Infrastructure", "IoT Smart Fleet", "5G Enterprise", "Unified Communications", "Security Solutions"];

const SORTS = [
  { value: "value-desc", label: "Value (High to Low)" },
  { value: "value-asc", label: "Value (Low to High)" },
  { value: "prob-desc", label: "Probability (High to Low)" },
  { value: "close-asc", label: "Expected Close (Soonest)" },
];

const stageVariant = (s) =>
  ({ Qualification: "blue", Prospecting: "default", Proposal: "purple", Negotiation: "orange", "Closed Won": "green" })[s] ?? "default";

const priorityVariant = (p) => (p === "High" ? "red" : p === "Medium" ? "yellow" : "default");

const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-US");

function Stat({ title, value, sub, icon: Icon }) {
  return (
    <Card className="px-6 pb-6 pt-[26px]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-900">{title}</p>
        <Icon className="h-4 w-4 text-slate-500" />
      </div>
      <p className="mt-2 text-2xl font-bold leading-8 text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{sub}</p>
    </Card>
  );
}

const ActionBtn = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    aria-label={label}
    title={label}
    className="flex h-9 w-[42px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
  >
    <Icon className="h-4 w-4" />
  </button>
);

export default function SalesDeals() {
  const { data: fetched = [] } = useOpportunities();
  const { data: leads = [] } = useLeads();
  const opps = fetched;
  const createOpportunity = useCreateOpportunity();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("all");
  const [product, setProduct] = useState("all");
  const [sort, setSort] = useState("value-desc");
  const [detail, setDetail] = useState(null);
  const [roi, setRoi] = useState(null);
  const [creating, setCreating] = useState(false);
  const stats = useMemo(() => {
    const weighted = opps.reduce((s, o) => s + (o.value * o.probability) / 100, 0);
    return {
      weighted: Math.round(weighted * 10) / 10,
      count: opps.length,
      avg: opps.length ? Math.round(opps.reduce((s, o) => s + o.probability, 0) / opps.length) : 0,
      quarter: opps.filter((o) => daysUntil(o.expectedClose) <= 90).length,
    };
  }, [opps]);
  const rows = useMemo(() => {
    const t = q.toLowerCase();
    const r = opps.filter(
      (o) =>
        (!t || o.company.toLowerCase().includes(t) || o.contact.toLowerCase().includes(t)) &&
        (stage === "all" || o.stage === stage) &&
        (product === "all" || o.product === product),
    );
    const cmp = {
      "value-desc": (a, b) => b.value - a.value,
      "value-asc": (a, b) => a.value - b.value,
      "prob-desc": (a, b) => b.probability - a.probability,
      "close-asc": (a, b) => +new Date(a.expectedClose) - +new Date(b.expectedClose),
    };
    return [...r].sort(cmp[sort]);
  }, [opps, q, stage, product, sort]);
  const createOpp = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const lead = leads.find((l) => l.id === f.get("lead"));
    if (!lead) return toast({ title: "Select a lead", variant: "destructive" });
    const value = Number(f.get("value")) || 0;
    const prob = Number(f.get("probability")) || 20;
    const prod = String(f.get("product"));
    createOpportunity.mutate(
      { leadId: lead.id, product: prod, value, probability: prob, trigger: String(f.get("trigger") || "") },
      {
        onSuccess: () => {
          setCreating(false);
          toast({ title: "Opportunity created", description: `${lead.companyName} — ${formatEuro(value)}` });
        },
        onError: (err) => toast({ title: "Could not create opportunity", description: err.message, variant: "destructive" }),
      },
    );
  };
  return (
    <div className="p-6">
      <PageTitle
        title="Sales Opportunities"
        subtitle="Track and manage your sales pipeline"
        actions={
          <Button onClick={() => setCreating(true)} data-testid="button-new-opportunity">
            <DollarSign /> New Opportunity
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-6 xl:grid-cols-4">
        <Stat title="Total Pipeline Value" value={formatEuro(stats.weighted)} sub="Weighted by probability" icon={DollarSign} />
        <Stat title="Total Opportunities" value={String(stats.count)} sub="Active deals" icon={Target} />
        <Stat title="Avg. Probability" value={`${stats.avg}%`} sub="Win probability" icon={TrendingUp} />
        <Stat title="This Quarter" value={String(stats.quarter)} sub="Closing this quarter" icon={Calendar} />
      </div>

      <Card className="mt-6 p-6">
        <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
          <Filter className="h-5 w-5" /> Filters & Search
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search opportunities..." className="bg-slate-50 pl-10" />
          </div>
          <Select value={stage} onValueChange={setStage} options={[{ value: "all", label: "All Stages" }, ...STAGES]} />
          <Select value={product} onValueChange={setProduct} options={[{ value: "all", label: "All Products" }, ...PRODUCTS]} />
          <Select value={sort} onValueChange={setSort} options={SORTS} />
        </div>
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Sales Opportunities</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                {["Company", "Product", "Value", "Probability", "Stage", "Expected Close", "Trigger", "Priority", "Actions"].map((h) => (
                  <th key={h} className="h-12 px-4 font-medium">
                    {h === "Expected Close" ? (
                      <>
                        Expected
                        <br />
                        Close
                      </>
                    ) : (
                      h
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const days = daysUntil(o.expectedClose);
                return (
                  <tr key={o.id} className="border-b border-slate-200 hover:bg-slate-50/60">
                    <td className="w-[200px] px-4 py-4">
                      <p className="font-medium text-slate-900">{o.company}</p>
                      <p className="text-slate-500">{o.contact}</p>
                    </td>
                    <td className="w-[150px] px-4 py-4">
                      <p className="font-medium text-slate-900">{o.product}</p>
                      <p className="text-slate-500">{o.productCategory}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-900">{formatEuro(o.value)}</p>
                      <p className="text-slate-500">
                        Weighted:
                        <br />
                        {formatEuro(Math.round(o.value * o.probability) / 100)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium">{o.probability}%</p>
                      <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full bg-[#E60000]" style={{ width: `${o.probability}%` }} />
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={stageVariant(o.stage)}>{o.stage}</Badge>
                    </td>
                    <td className="px-4 py-4">
                      <p>{fmtDate(o.expectedClose)}</p>
                      <p className="text-xs text-slate-500">{days} days</p>
                    </td>
                    <td className="max-w-[160px] px-4 py-4">
                      <p className="truncate" title={o.trigger}>
                        {o.trigger}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={priorityVariant(o.priority)}>{o.priority}</Badge>
                    </td>
                    <td className="px-4 py-4">
                      <div className="grid w-fit grid-cols-2 gap-1">
                        <ActionBtn icon={Eye} label="View details" onClick={() => setDetail(o)} />
                        <ActionBtn
                          icon={PlusCircle}
                          label="Create proposal"
                          onClick={() =>
                            toast({ title: "Proposal draft started", description: `Simulated proposal for ${o.company} — ${o.product}.` })
                          }
                        />
                        <ActionBtn
                          icon={Play}
                          label="Schedule demo"
                          onClick={() =>
                            toast({ title: "Demo request logged", description: `Simulated: demo of ${o.product} for ${o.contact}.` })
                          }
                        />
                        <ActionBtn icon={Calculator} label="ROI calculator" onClick={() => setRoi(o)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    No opportunities match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Detail */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent>
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle>{detail.company}</DialogTitle>
                <DialogDescription>
                  {detail.product} · {detail.stage}
                </DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["Contact", detail.contact],
                  ["Value", formatEuro(detail.value)],
                  ["Probability", `${detail.probability}%`],
                  ["Weighted", formatEuro(Math.round(detail.value * detail.probability) / 100)],
                  ["Expected close", fmtDate(detail.expectedClose)],
                  ["Priority", detail.priority],
                  ["Trigger", detail.trigger],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <DialogFooter>
                <Button variant="outline" asChild>
                  <Link href={`/leads/${detail.leadId}`}>Open lead</Link>
                </Button>
                <Button asChild>
                  <Link href={`/sales-outreach?lead=${detail.leadId}`}>Prepare outreach</Link>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ROI */}
      <Dialog open={!!roi} onOpenChange={(o) => !o && setRoi(null)}>
        <DialogContent>
          {roi &&
            (() => {
              const saving = Math.round(roi.value * 0.3);
              return (
                <>
                  <DialogHeader>
                    <DialogTitle>ROI Estimate — {roi.company}</DialogTitle>
                    <DialogDescription>Illustrative calculation (assumes 30% annual savings). Not a quote.</DialogDescription>
                  </DialogHeader>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-slate-500">Investment</dt>
                      <dd className="text-lg font-semibold">{formatEuro(roi.value)}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Est. annual savings</dt>
                      <dd className="text-lg font-semibold text-green-600">{formatEuro(saving)}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Payback period</dt>
                      <dd className="text-lg font-semibold">{((roi.value / saving) * 12).toFixed(0)} months</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">3-year ROI</dt>
                      <dd className="text-lg font-semibold">{Math.round(((saving * 3 - roi.value) / roi.value) * 100)}%</dd>
                    </div>
                  </dl>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>

      {/* Create */}
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Opportunity</DialogTitle>
            <DialogDescription>Saved to the shared pipeline.</DialogDescription>
          </DialogHeader>
          <form onSubmit={createOpp} className="grid gap-4">
            <div className="grid gap-2">
              <Label>Lead</Label>
              <select name="lead" className="h-10 rounded-lg border border-slate-200 px-3 text-sm" defaultValue="">
                <option value="" disabled>
                  Select a lead…
                </option>
                {leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.companyName}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label>Product</Label>
              <select name="product" className="h-10 rounded-lg border border-slate-200 px-3 text-sm">
                {PRODUCTS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Value (€)</Label>
                <Input name="value" type="number" min={0} defaultValue={25000} />
              </div>
              <div className="grid gap-2">
                <Label>Probability (%)</Label>
                <Input name="probability" type="number" min={0} max={100} defaultValue={30} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Trigger</Label>
              <Input name="trigger" placeholder="e.g. New site expansion" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Opportunity</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
