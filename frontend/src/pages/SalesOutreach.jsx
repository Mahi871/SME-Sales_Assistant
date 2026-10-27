import { useMemo, useState } from "react";
import { useLocation, useSearch } from "wouter";
import {
  Clock,
  Copy,
  Download,
  Mail,
  Phone,
  Presentation,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  SquarePen,
  Target,
  TrendingUp,
  Check,
} from "lucide-react";
import { LinkedInIcon } from "@/components/common/LinkedInIcon";
import { PageTitle } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useLeads } from "@/lib/api";
import { cn } from "@/lib/utils";

const TYPE_ICON = { Email: Mail, LinkedIn: LinkedInIcon, "Call Script": Phone, Presentation };

const GREETING = { Professional: "Hi", Friendly: "Hello", Direct: "Hi", Consultative: "Dear" };

const SIGNOFF = { Professional: "Best regards", Friendly: "Cheers", Direct: "Thanks", Consultative: "Kind regards" };

const COLD_EMAIL = `I hope this email finds you well. I'm reaching out because I've been following [Company Name]'s growth in the [Industry] sector, and I believe Vodafone can help accelerate your digital transformation initiatives.

Our [Industry] clients typically see:
• 40% reduction in operational costs
• 60% faster deployment times
• Enhanced security and compliance

I'd love to share how companies similar to [Company Name] have achieved these results. Would you be open to a brief 15-minute conversation this week?`;

const STAGE_BODY = {
  "Cold Outreach": COLD_EMAIL,
  "Follow-up": `I wanted to follow up on my previous message about supporting [Company Name]'s connectivity roadmap.

Since then, we've helped another [Industry] business reduce network downtime by 45% within three months. I think a similar approach could work well for your team.

Would Tuesday or Thursday this week suit you for a short call?`,
  Proposal: `Thank you for the productive conversation. As discussed, I've attached a tailored proposal for [Company Name] covering:
• Managed connectivity across all sites
• Business mobile for your field teams
• 24/7 business support with guaranteed SLAs

I'm happy to walk your team through the numbers — when would be a good time?`,
  Closing: `Thank you again for considering Vodafone Business as [Company Name]'s partner. To keep the rollout on schedule for next quarter, we'd need the signed agreement by the end of this month.

If there are any final questions on terms or implementation, I can set up a call with our solutions team this week.`,
};

function buildTemplate(type, tone, stage) {
  const base = { id: `${type}-${tone}-${stage}`, type, tone, stage, title: `${stage} - ${tone}` };
  if (type === "Email")
    return {
      ...base,
      read: "2-3 min read",
      subject:
        stage === "Cold Outreach"
          ? "Transform [Company Name]'s [Industry] operations with Vodafone"
          : stage === "Follow-up"
            ? "Following up: connectivity for [Company Name]"
            : stage === "Proposal"
              ? "Your Vodafone Business proposal — [Company Name]"
              : "Next steps for [Company Name] and Vodafone Business",
      body: `${GREETING[tone]} [Contact Name],\n\n${STAGE_BODY[stage]}\n\n${SIGNOFF[tone]},\n[Your Name]\nVodafone Business Solutions`,
    };
  if (type === "LinkedIn")
    return {
      ...base,
      read: "1 min read",
      body: `${GREETING[tone]} [Contact Name], I've been following [Company Name]'s progress in [Industry] — impressive growth. I work with similar companies on connectivity and digital workplace solutions and would value connecting. ${stage === "Cold Outreach" ? "Open to a quick chat sometime?" : "Happy to share a short case study if useful."}`,
    };
  if (type === "Call Script")
    return {
      ...base,
      read: "60-90 sec",
      body: `OPENING\n"${GREETING[tone]} [Contact Name], this is [Your Name] from Vodafone Business Solutions."\n\nREASON FOR CALLING\n"I'm calling because we've been helping [Industry] companies like [Company Name] overcome challenges with digital transformation and cloud infrastructure."\n\nSOCIAL PROOF\n"A company similar to yours recently reduced operational costs by 35%."\n\nPERMISSION\n"Do you have 2-3 minutes to chat?"\n\nNEXT STEP\n"Would next Tuesday at 10 AM work for a short conversation?"`,
    };
  return {
    ...base,
    read: "5 slides",
    body: `Slide 1 — [Company Name] today: priorities in [Industry]\nSlide 2 — Challenges: connectivity, security, cost control\nSlide 3 — Vodafone Business solution overview\nSlide 4 — Results from similar [Industry] customers\nSlide 5 — Proposed next steps and timeline`,
  };
}

const personalize = (text, lead) =>
  lead
    ? text
        .replace(/\[Company Name\]/g, lead.companyName)
        .replace(/\[Contact Name\]/g, lead.contactName)
        .replace(/\[Industry\]/g, lead.industry)
    : text;

function TemplateCard({ t, lead }) {
  const [, navigate] = useLocation();
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [body, setBody] = useState(null);
  const subject = t.subject ? personalize(t.subject, lead) : undefined;
  const content = body ?? personalize(t.body, lead);
  const Icon = TYPE_ICON[t.type];
  const copy = async () => {
    await navigator.clipboard?.writeText((subject ? `Subject: ${subject}\n\n` : "") + content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast({ title: "Copied to clipboard" });
  };
  const download = () => {
    const blob = new Blob([(subject ? `Subject: ${subject}\n\n` : "") + content], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${t.title.replace(/\W+/g, "-").toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
            <Icon className="h-4 w-4" /> {t.title}
          </h3>
          <div className="mt-2 flex gap-2">
            <Badge variant="blue">{t.type}</Badge>
            <Badge>{t.tone}</Badge>
            <Badge variant="outline">{t.read}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" className="h-9 w-10" onClick={() => setEditing((e) => !e)} aria-label="Edit">
            <SquarePen />
          </Button>
          <Button
            variant="blue"
            size="icon"
            className="h-9 w-10"
            onClick={() => navigate("/sales-outreach/practice")}
            aria-label="Practice"
          >
            <Play />
          </Button>
          <Button variant="outline" size="icon" className="h-9 w-10" onClick={copy} aria-label="Copy">
            {copied ? <Check /> : <Copy />}
          </Button>
          <Button variant="outline" size="icon" className="h-9 w-10" onClick={download} aria-label="Download">
            <Download />
          </Button>
        </div>
      </div>
      {subject && (
        <div className="mt-6">
          <p className="text-sm font-medium text-slate-900">Subject:</p>
          <p className="mt-2 rounded border-l-4 border-blue-500 bg-slate-50 px-3 py-2 text-sm text-slate-900">{subject}</p>
        </div>
      )}
      <div className="mt-6">
        <p className="text-sm font-medium text-slate-900">Content:</p>
        {editing ? (
          <textarea
            value={content}
            onChange={(e) => setBody(e.target.value)}
            rows={18}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-4 text-sm leading-5 focus:outline-none focus:ring-2 focus:ring-red-500/30"
          />
        ) : (
          <div className="mt-2 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-5 text-slate-900">
            {content}
          </div>
        )}
      </div>
    </Card>
  );
}

export default function SalesOutreach() {
  const search = new URLSearchParams(useSearch());
  const { data: leads = [] } = useLeads();
  const [leadId, setLeadId] = useState(search.get("lead") ?? "generic");
  const [type, setType] = useState("Email");
  const [tone, setTone] = useState("Professional");
  const [stage, setStage] = useState("Cold Outreach");
  const [custom, setCustom] = useState([]);
  const [timing, setTiming] = useState(false);
  const lead = leads.find((l) => l.id === leadId);
  const template = useMemo(() => buildTemplate(type, tone, stage), [type, tone, stage]);
  const clear = () => {
    setLeadId("generic");
    setType("Email");
    setTone("Professional");
    setStage("Cold Outreach");
    setCustom([]);
  };
  const generateCustom = () => {
    const t = buildTemplate(type, tone === "Professional" ? "Consultative" : "Professional", stage);
    setCustom((c) => [{ ...t, id: `custom-${Date.now()}`, title: `Custom ${stage} - ${t.tone}` }, ...c].slice(0, 3));
    toast({ title: "Custom template generated", description: "Simulated AI variant added below." });
  };
  const QUICK = [
    { label: "Email Templates", icon: Mail, run: () => setType("Email") },
    {
      label: "Social Media Lookup",
      icon: Search,
      run: () =>
        window.open(`https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(lead?.companyName ?? "")}`, "_blank"),
    },
    {
      label: "Company News",
      icon: TrendingUp,
      run: () => window.open(`https://news.google.com/search?q=${encodeURIComponent(lead?.companyName ?? "Vodafone Business")}`, "_blank"),
    },
    { label: "Timing Optimizer", icon: Clock, run: () => setTiming(true) },
  ];
  return (
    <div className="p-6">
      <PageTitle
        title="Sales Outreach Center"
        subtitle="Personalized templates for emails, LinkedIn, calls, and presentations"
        actions={
          <Button onClick={generateCustom}>
            <Sparkles /> Generate Custom
          </Button>
        }
      />

      <Card className="p-6">
        <h2 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Personalization & Filters</h2>
        <div className="mt-6 flex flex-wrap items-end gap-4">
          {[
            {
              label: "Target Lead",
              el: (
                <Select
                  value={leadId}
                  onValueChange={setLeadId}
                  options={[{ value: "generic", label: "Generic Template" }, ...leads.map((l) => ({ value: l.id, label: l.companyName }))]}
                />
              ),
            },
            {
              label: "Message Type",
              el: <Select value={type} onValueChange={(v) => setType(v)} options={["Email", "LinkedIn", "Call Script", "Presentation"]} />,
            },
            {
              label: "Tone",
              el: (
                <Select value={tone} onValueChange={(v) => setTone(v)} options={["Professional", "Friendly", "Direct", "Consultative"]} />
              ),
            },
            {
              label: "Sales Stage",
              el: (
                <Select value={stage} onValueChange={(v) => setStage(v)} options={["Cold Outreach", "Follow-up", "Proposal", "Closing"]} />
              ),
            },
          ].map((f) => (
            <div key={f.label} className="w-[236px]">
              <Label className="mb-2 block">{f.label}</Label>
              {f.el}
            </div>
          ))}
          <Button variant="outline" onClick={clear} className="px-4">
            <RefreshCw /> <span className="ml-1">Clear</span>
          </Button>
        </div>
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
          <Target className="h-5 w-5" /> Quick Outreach Actions
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {QUICK.map((q) => (
            <button
              key={q.label}
              onClick={q.run}
              className="flex h-24 flex-col items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-900 shadow-sm hover:bg-slate-50"
            >
              <q.icon className="h-4 w-4" /> {q.label}
            </button>
          ))}
        </div>
      </Card>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {custom.map((t) => (
          <TemplateCard key={t.id + leadId} t={t} lead={lead} />
        ))}
        <TemplateCard key={template.id + leadId} t={template} lead={lead} />
      </div>

      <Dialog open={timing} onOpenChange={setTiming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Timing Optimizer</DialogTitle>
            <DialogDescription>
              Suggested send/call windows{lead ? ` for ${lead.companyName}` : ""} (based on sample engagement data).
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2 text-sm">
            {[
              ["Email", "Tue–Thu, 09:30–10:30"],
              ["LinkedIn", "Wed, 12:00–13:00"],
              ["Call", "Tue–Thu, 10:00–11:00 or 14:00–15:00"],
              ["Avoid", "Monday mornings, Friday afternoons"],
            ].map(([k, v]) => (
              <li key={k} className={cn("flex justify-between rounded-lg border border-slate-200 px-3 py-2", k === "Avoid" && "bg-red-50")}>
                <span className="font-medium">{k}</span>
                <span className="text-slate-600">{v}</span>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
