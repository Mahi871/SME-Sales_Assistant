import { useMemo, useState } from "react";
import {
  BookOpen,
  Brain,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Filter,
  Lightbulb,
  Search,
  Shield,
  Target,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { PageTitle } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { COMPETITORS, SALES_MATERIALS } from "@/data/materials";
import { downloadPlaceholder } from "./Materials";
import { useLeads } from "@/lib/api";
import { cn } from "@/lib/utils";

const ICONS = { file: FileText, book: BookOpen, target: Target, eye: Eye };

const TYPE_VARIANT = {
  "Case Study": "green",
  Whitepaper: "blue",
  "ROI Calculator": "red",
  Demo: "orange",
  Comparison: "purple",
};

function MaterialCard({ m }) {
  const Icon = ICONS[m.icon];
  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-start gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
            <Icon className="mt-1 h-4 w-4 shrink-0" /> {m.title}
          </h3>
          <div className="mt-2 flex flex-wrap gap-2 pl-6">
            <Badge variant={TYPE_VARIANT[m.type] ?? "default"}>{m.type}</Badge>
            {m.industry && <Badge variant="outline">{m.industry}</Badge>}
            <Badge variant="outline">{m.minutes} minutes</Badge>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className={cn("text-lg font-bold", m.score >= 90 ? "text-green-600" : "text-yellow-600")}>{m.score}%</div>
          <div className="text-xs text-slate-500">Relevance</div>
        </div>
      </div>
      <p className="mt-6 text-sm leading-5 text-slate-600">{m.description}</p>
      <div className="mt-4 rounded border-l-4 border-blue-500 bg-blue-50 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-blue-800">
          <Brain className="h-4 w-4" /> AI Insight
        </p>
        <p className="mt-1 text-sm leading-5 text-blue-700">{m.insight}</p>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-900">Key Benefits:</p>
      <ul className="mt-2 space-y-1">
        {m.benefits.map((b) => (
          <li key={b} className="flex items-center gap-2 text-sm text-slate-900">
            <CheckCircle2 className="h-3 w-3 text-green-500" />
            {b}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
        <span className="text-sm text-slate-500">Target: {m.target}</span>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="outline"
            onClick={() => toast({ title: "Placeholder resource", description: `${m.url} is not an approved asset in this replica.` })}
          >
            <Eye /> View
          </Button>
          <Button onClick={() => downloadPlaceholder(m.title)}>
            <Download /> Download
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default function SalesMaterials() {
  const { data: leads = [] } = useLeads();
  const [q, setQ] = useState("");
  const [leadId, setLeadId] = useState("all");
  const [type, setType] = useState("all");
  const [industry, setIndustry] = useState("all");
  const [requesting, setRequesting] = useState(false);
  const lead = leads.find((l) => l.id === leadId);
  const rows = useMemo(
    () =>
      SALES_MATERIALS.map((m) => ({ ...m, score: Math.min(99, m.relevance + (lead && m.industry === lead.industry ? 5 : 0)) }))
        .filter(
          (m) =>
            (!q || [m.title, m.description, m.type].join(" ").toLowerCase().includes(q.toLowerCase())) &&
            (type === "all" || m.type === type) &&
            (industry === "all" || m.industry === industry),
        )
        .sort((a, b) => (lead ? b.score - a.score : 0)),
    [q, type, industry, lead],
  );
  const submitRequest = (e) => {
    e.preventDefault();
    setRequesting(false);
    toast({ title: "Request submitted (simulated)", description: "The marketing team would be notified in a connected deployment." });
  };
  return (
    <div className="p-6">
      <PageTitle
        title="Sales Materials & Competitive Intelligence"
        subtitle="AI-curated resources and competitive insights for every sales situation"
        actions={
          <Button onClick={() => setRequesting(true)}>
            <Lightbulb /> Request Custom Material
          </Button>
        }
      />

      <Card className="p-6">
        <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
          <Filter className="h-5 w-5" /> Smart Filtering & Personalization
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search materials..." className="bg-slate-50 pl-10" />
          </div>
          <Select
            value={leadId}
            onValueChange={setLeadId}
            options={[{ value: "all", label: "All Materials" }, ...leads.map((l) => ({ value: l.id, label: `For ${l.companyName}` }))]}
          />
          <Select
            value={type}
            onValueChange={setType}
            options={[{ value: "all", label: "All Types" }, "Case Study", "Whitepaper", "ROI Calculator", "Demo", "Comparison"]}
          />
          <Select
            value={industry}
            onValueChange={setIndustry}
            options={[{ value: "all", label: "All Industries" }, "Retail", "Manufacturing", "Healthcare"]}
          />
        </div>
      </Card>

      <Tabs defaultValue="materials" className="mt-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="materials">Sales Materials</TabsTrigger>
          <TabsTrigger value="competitive">Competitive Intelligence</TabsTrigger>
        </TabsList>
        <TabsContent value="materials" className="mt-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {rows.map((m) => (
              <MaterialCard key={m.id} m={m} />
            ))}
          </div>
          {rows.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No materials match these filters.</p>}
        </TabsContent>
        <TabsContent value="competitive" className="mt-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {COMPETITORS.map((c) => (
              <Card key={c.name} className="p-6">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight">
                    <Shield className="h-5 w-5 text-[#E60000]" /> {c.name}
                  </h3>
                  <div className="flex gap-2">
                    <Badge variant="outline">{c.share}</Badge>
                    <Badge variant={c.threat === "High" ? "red" : c.threat === "Medium" ? "yellow" : "green"}>{c.threat} threat</Badge>
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-medium text-green-700">
                      <ThumbsUp className="h-4 w-4" /> Strengths
                    </p>
                    <ul className="mt-2 space-y-1 text-sm text-slate-700">
                      {c.strengths.map((s) => (
                        <li key={s}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="flex items-center gap-2 text-sm font-medium text-red-700">
                      <ThumbsDown className="h-4 w-4" /> Weaknesses
                    </p>
                    <ul className="mt-2 space-y-1 text-sm text-slate-700">
                      {c.weaknesses.map((s) => (
                        <li key={s}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-4 rounded border-l-4 border-blue-500 bg-blue-50 p-4">
                  <p className="text-sm font-medium text-blue-800">Vodafone Positioning</p>
                  <p className="mt-1 text-sm text-blue-700">{c.positioning}</p>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={requesting} onOpenChange={setRequesting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Custom Material</DialogTitle>
            <DialogDescription>Describe the resource you need. (Simulated — no request is sent.)</DialogDescription>
          </DialogHeader>
          <form onSubmit={submitRequest} className="grid gap-4">
            <div className="grid gap-2">
              <Label>Title</Label>
              <Input required placeholder="e.g. Healthcare 5G one-pager" />
            </div>
            <div className="grid gap-2">
              <Label>Details</Label>
              <Textarea placeholder="Audience, industry, format, deadline…" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRequesting(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit Request</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
