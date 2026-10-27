import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearch } from "wouter";
import { ArrowLeft, Bot, Building2, Loader2, MapPin, Send, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { queryClient, useLead, request } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { cn, timeNow } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IntentBadge } from "@/components/leads/badges";
import { SECTIONS, SectionBody } from "@/components/lead-profile/sections";
import { CompanyOverview } from "@/components/lead-profile/CompanyOverview";
import NotFound from "./NotFound";

export default function LeadProfile() {
  const { id } = useParams();
  const search = new URLSearchParams(useSearch());
  const { data: lead, isLoading, isError } = useLead(id);
  const [section, setSection] = useState(search.get("section") || "context");
  const { data: history = [] } = useQuery({ queryKey: ["/api/leads", id, "chat"], queryFn: () => request("GET", `/api/leads/${id}/chat`) });
  const [pending, setPending] = useState(null); // the question being answered
  const messages = [...history, ...(pending ? [pending] : [])].map((m) => ({
    ...m,
    timestamp: m.timestamp ?? new Date(m.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
  }));
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [welcomeTime] = useState(timeNow);
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);
  if (isLoading)
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading lead…
      </div>
    );
  if (isError || !lead) return <NotFound />;
  const sectionLabel = SECTIONS.find((s) => s.key === section).label.toLowerCase();
  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setPending({ role: "user", content: text, timestamp: timeNow() });
    setBusy(true);
    try {
      const r = await request("POST", `/api/leads/${lead.id}/chat`, { message: text });
      queryClient.setQueryData(["/api/leads", id, "chat"], r.messages); // saved in the database
    } catch (err) {
      toast({ title: "Message failed", description: err.message, variant: "destructive" });
    } finally {
      setPending(null);
      setBusy(false);
    }
  };
  return (
    <div className="flex h-full min-h-0">
      {/* Lead panel */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-slate-50">
        <div className="border-b border-slate-200 p-6">
          <Button asChild variant="outline" className="h-9 px-3">
            <Link href="/leads">
              <ArrowLeft /> <span className="ml-2">Back to Leads</span>
            </Link>
          </Button>
          <h1 className="mt-5 text-xl font-bold leading-7 text-slate-900">{lead.companyName}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {lead.industry}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {lead.size}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {lead.location.split(",")[0]}
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{lead.propensityScore}/100</div>
              <div className="text-xs text-slate-500">Score</div>
            </div>
            <IntentBadge level={lead.intentLevel} />
          </div>
        </div>
        <nav className="space-y-2 p-4">
          {SECTIONS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSection(key)}
              data-testid={`section-${key}`}
              className={cn(
                "flex h-11 w-full items-center gap-3 rounded-lg px-4 text-sm font-medium transition-colors",
                section === key ? "bg-[#E60000] text-white shadow-sm" : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Research + assistant */}
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="scrollbar-thin flex-1 overflow-y-auto p-6">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-100 px-4 py-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E60000] text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div className="ml-1">
              <p className="text-base font-medium leading-6 text-slate-900">AI Sales Assistant</p>
              <p className="text-sm text-slate-500">
                Here's everything about {lead.companyName}'s {sectionLabel}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
            <div className="max-w-[80%] rounded-lg bg-slate-100 px-3 py-2.5 text-sm leading-5 text-slate-600">
              Welcome to {lead.companyName}'s profile! I'm your AI sales assistant. I can help you with insights about this lead,
              competitive analysis, talking points, and more. What would you like to know?
              <div className="mt-1 text-xs text-slate-500">{welcomeTime}</div>
            </div>
            <div className="my-6 border-t border-slate-200" />
            <p className="text-sm text-slate-600">
              Here's what I found about {lead.companyName}'s {sectionLabel}:
            </p>
            <div className="mt-4 space-y-6">
              <SectionBody k={section} lead={lead} />
              <CompanyOverview key={lead.id + lead.description} lead={lead} />
            </div>

            {messages.length > 0 && (
              <div className="mt-6 space-y-3 border-t border-slate-200 pt-6">
                {messages.map((m, i) => (
                  <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[80%] rounded-lg px-3 py-2.5 text-sm leading-5",
                        m.role === "user" ? "bg-[#E60000] text-white" : "bg-slate-100 text-slate-700",
                      )}
                    >
                      {m.content}
                      <div className={cn("mt-1 text-xs", m.role === "user" ? "text-red-100" : "text-slate-500")}>{m.timestamp}</div>
                    </div>
                  </div>
                ))}
                {busy && (
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
                  </div>
                )}
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <form onSubmit={send} className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white px-4 py-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about this lead..."
            className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
            data-testid="input-lead-chat"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || busy}
            className="disabled:bg-red-400 disabled:opacity-100"
            aria-label="Send"
          >
            <Send />
          </Button>
        </form>
      </section>
    </div>
  );
}
