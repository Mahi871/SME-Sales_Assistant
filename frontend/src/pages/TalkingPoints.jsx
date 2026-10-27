import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Clock, Copy, Mail, Phone, Search, Star, User } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LinkedInIcon } from "@/components/common/LinkedInIcon";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { queryClient, request, useTalkingPoints } from "@/lib/api";
import { cn } from "@/lib/utils";

const TYPES = {
  linkedin: {
    label: "LinkedIn Message",
    plural: "LinkedIn Messages",
    icon: LinkedInIcon,
    badge: "bg-purple-100 text-purple-800",
    border: "border-l-purple-500",
  },
  call_script: {
    label: "Call Script",
    plural: "Call Scripts",
    icon: Phone,
    badge: "bg-blue-100 text-blue-800",
    border: "border-l-blue-500",
  },
  email: { label: "Email Draft", plural: "Email Drafts", icon: Mail, badge: "bg-green-100 text-green-800", border: "border-l-green-500" },
};

const preview = (s, n = 110) => {
  const flat = s.replace(/\s+/g, " ").trim();
  return flat.length > n ? flat.slice(0, n).replace(/[,.\s]+\S*$/, "") + ",..." : flat;
};

function TPCard({ tp }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = TYPES[tp.type];
  const date = new Date(tp.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const copy = async () => {
    await navigator.clipboard?.writeText(tp.content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast({ title: "Copied to clipboard" });
  };
  const use = async () => {
    await request("PATCH", `/api/talking-points/${tp.id}`, { used: true });
    await navigator.clipboard?.writeText(tp.content).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ["/api/talking-points"] });
    toast({ title: "Pitch marked as used", description: "Content copied to your clipboard." });
  };
  return (
    <Card className={cn("flex flex-col border-l-4 p-6", t.border)} data-testid={`tp-${tp.id}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", t.badge)}>
            <t.icon className="h-3 w-3" /> {t.label}
          </span>
          {tp.rating && (
            <span className="flex items-center gap-1 text-xs font-medium text-yellow-600">
              <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
              {tp.rating}/5
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={copy} className="rounded p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Copy">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
          <button onClick={() => setOpen((o) => !o)} className="rounded p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Expand">
            {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <h3 className="mt-3 text-base font-semibold leading-6 text-slate-900">{tp.title}</h3>
      {open ? (
        <div className="mt-3 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm leading-5 text-slate-700">
          {tp.content}
        </div>
      ) : (
        <p className="mt-3 text-sm leading-6 text-slate-500">{preview(tp.content)}</p>
      )}
      <div className="mt-4 flex items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex shrink-0 items-center gap-1">
            <Clock className="h-3 w-3" />
            {date}
          </span>
          <span className="flex min-w-0 items-center gap-1">
            <User className="h-3 w-3 shrink-0" />
            <span className="line-clamp-2">{tp.contactName}</span>
          </span>
        </div>
        {tp.used ? (
          <span className="shrink-0 rounded-lg border border-green-100 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-600">
            ✓ Used Successfully
          </span>
        ) : (
          <button
            onClick={use}
            className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#E60000] hover:bg-red-50"
          >
            Use This Pitch
          </button>
        )}
      </div>
    </Card>
  );
}

export default function TalkingPoints() {
  const { data: tps = [], isLoading } = useTalkingPoints();
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [lead, setLead] = useState("all");
  const [status, setStatus] = useState("all");
  const companies = useMemo(() => [...new Set(tps.map((t) => t.companyName))], [tps]);
  const counts = {
    total: tps.length,
    email: tps.filter((t) => t.type === "email").length,
    call: tps.filter((t) => t.type === "call_script").length,
    li: tps.filter((t) => t.type === "linkedin").length,
    used: tps.filter((t) => t.used).length,
  };
  const rows = tps.filter((t) => {
    const s = q.toLowerCase();
    return (
      (!s || [t.title, t.content, t.companyName].some((v) => v.toLowerCase().includes(s))) &&
      (type === "all" || t.type === type) &&
      (lead === "all" || t.companyName === lead) &&
      (status === "all" || (status === "used" ? t.used : !t.used))
    );
  });
  const Stat = ({ n, label, color }) => (
    <Card className="py-5 text-center">
      <div className={cn("text-2xl font-bold leading-8", color)}>{n}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </Card>
  );
  return (
    <>
      <PageHeader title="Talking Points" subtitle="Manage and organize your AI-generated sales content" />
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          <Stat n={counts.total} label="Total" color="text-[#E60000]" />
          <Stat n={counts.email} label="Email Drafts" color="text-green-600" />
          <Stat n={counts.call} label="Call Scripts" color="text-blue-600" />
          <Stat n={counts.li} label="LinkedIn" color="text-purple-600" />
          <Stat n={counts.used} label="Used" color="text-orange-600" />
        </div>

        <div className="mt-6 flex flex-wrap gap-4">
          <div className="relative min-w-[260px] flex-[2]">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search talking points by title, content, or company..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
            />
          </div>
          <Select
            className="flex-1"
            value={type}
            onValueChange={setType}
            options={[
              { value: "all", label: "All Types" },
              { value: "email", label: "Email Drafts" },
              { value: "call_script", label: "Call Scripts" },
              { value: "linkedin", label: "LinkedIn Messages" },
            ]}
          />
          <Select className="flex-1" value={lead} onValueChange={setLead} options={[{ value: "all", label: "All Leads" }, ...companies]} />
          <Select
            className="flex-1"
            value={status}
            onValueChange={setStatus}
            options={[
              { value: "all", label: "All Status" },
              { value: "used", label: "Used" },
              { value: "unused", label: "Not Used" },
            ]}
          />
        </div>
        <p className="mt-6 text-sm text-slate-500">
          Showing {rows.length} of {tps.length} talking points
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {isLoading && <p className="text-sm text-slate-500">Loading…</p>}
          {rows.map((t) => (
            <TPCard key={t.id} tp={t} />
          ))}
        </div>
      </div>
    </>
  );
}
