import { Link } from "wouter";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  GitBranch,
  Lightbulb,
  MessageSquare,
  Mic,
  Network,
  Search,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const SECTIONS = [
  { key: "context", label: "Context", icon: Building2 },
  { key: "opportunities", label: "Opportunities", icon: Target },
  { key: "competitors", label: "Competitors", icon: BarChart3 },
  { key: "network", label: "Network", icon: GitBranch },
  { key: "persona", label: "Persona", icon: Network },
  { key: "outreach", label: "Outreach", icon: MessageSquare },
];

const THEMES = {
  context: {
    wrap: "border-blue-200 bg-blue-50",
    title: "text-blue-700",
    badge: "border-blue-300 bg-blue-100 text-blue-800",
    panel: "border-blue-300 bg-blue-100",
    panelTitle: "text-blue-800",
    panelText: "text-blue-700",
  },
  opportunities: {
    wrap: "border-green-200 bg-green-50",
    title: "text-green-700",
    badge: "border-green-300 bg-green-100 text-green-800",
    panel: "border-green-300 bg-green-100",
    panelTitle: "text-green-800",
    panelText: "text-green-700",
  },
  competitors: {
    wrap: "border-purple-200 bg-purple-50",
    title: "text-purple-700",
    badge: "border-purple-300 bg-purple-100 text-purple-800",
    panel: "border-purple-300 bg-purple-100",
    panelTitle: "text-purple-800",
    panelText: "text-purple-700",
  },
  network: {
    wrap: "border-indigo-200 bg-indigo-50",
    title: "text-indigo-700",
    badge: "border-indigo-300 bg-indigo-100 text-indigo-800",
    panel: "border-indigo-300 bg-indigo-100",
    panelTitle: "text-indigo-800",
    panelText: "text-indigo-700",
  },
  persona: {
    wrap: "border-orange-200 bg-orange-50",
    title: "text-orange-700",
    badge: "border-orange-300 bg-orange-100 text-orange-800",
    panel: "border-orange-300 bg-orange-100",
    panelTitle: "text-orange-800",
    panelText: "text-orange-700",
  },
  outreach: {
    wrap: "border-red-200 bg-red-50",
    title: "text-red-700",
    badge: "border-red-300 bg-red-100 text-red-800",
    panel: "border-red-300 bg-red-100",
    panelTitle: "text-red-800",
    panelText: "text-red-700",
  },
};

const SourceBox = ({ title, text }) => (
  <div className="rounded border border-slate-200 bg-white p-2">
    <p className="text-xs font-medium text-slate-900">{title}</p>
    <p className="text-xs leading-4 text-slate-600">{text}</p>
  </div>
);

const Dot = ({ color, title, text }) => (
  <div className="flex items-start gap-2">
    <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", color)} />
    <div>
      <p className="text-sm font-medium text-slate-900">{title}</p>
      <p className="text-xs leading-4 text-slate-600">{text}</p>
    </div>
  </div>
);

const InsightLine = ({ emoji, label, text }) => (
  <p className="text-sm leading-5 text-slate-800">
    {emoji} <strong className="font-semibold text-slate-900">{label}:</strong> {text}
  </p>
);

function Shell({ k, title, badge, left, right, panelTitle, panel }) {
  const t = THEMES[k];
  const Icon = k === "context" ? Search : SECTIONS.find((s) => s.key === k).icon;
  return (
    <div className={cn("rounded-lg border p-6", t.wrap)}>
      <h3 className={cn("flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight", t.title)}>
        <Icon className="h-5 w-5" /> {title}
        <span className={cn("ml-1 rounded-full border px-2 py-0.5 text-xs font-medium", t.badge)}>{badge}</span>
      </h3>
      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="space-y-2">{left}</div>
        <div className="space-y-4">
          {right}
          <div className={cn("rounded-lg border p-3", t.panel)}>
            <p className={cn("text-sm font-medium", t.panelTitle)}>💡 {panelTitle}</p>
            <div className={cn("mt-1 space-y-1.5 text-xs leading-4", t.panelText)}>{panel}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const Heading = ({ icon: Icon, color, children }) => (
  <p className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
    <Icon className={cn("h-4 w-4", color)} /> {children}
  </p>
);

const WhiteBox = ({ children }) => <div className="space-y-3 rounded-lg bg-white p-3">{children}</div>;

export function SectionBody({ k, lead }) {
  const c = lead.companyName;
  switch (k) {
    case "context":
      return (
        <Shell
          k={k}
          title="Context Research Intelligence"
          badge="Background"
          left={
            <>
              <Heading icon={CheckCircle2} color="text-green-600">
                Primary Information Sources
              </Heading>
              <SourceBox
                title="Recent News Coverage"
                text="Google News searches reveal current business priorities, challenges, and strategic announcements from the last 30-90 days."
              />
              <SourceBox
                title="Social Media Activity"
                text="LinkedIn company updates show real-time engagement, culture, and business focus areas."
              />
              <div className="pt-2">
                <Heading icon={Target} color="text-orange-500">
                  High-Impact Trigger Events
                </Heading>
              </div>
              <div className="space-y-2">
                <Dot
                  color="bg-green-500"
                  title="Funding & Investment"
                  text="Creates 3-6 month buying windows as companies scale infrastructure"
                />
                <Dot
                  color="bg-yellow-500"
                  title="Leadership Changes"
                  text="New executives often review existing vendor relationships within 90 days"
                />
                <Dot
                  color="bg-red-500"
                  title="Business Expansion"
                  text="New locations create immediate connectivity and communication needs"
                />
              </div>
            </>
          }
          right={
            <>
              <Heading icon={Zap} color="text-purple-600">
                Research Intelligence Insights
              </Heading>
              <WhiteBox>
                <InsightLine
                  emoji="📰"
                  label="News Analysis"
                  text="Companies typically announce technology needs 2-3 months before budget approval cycles"
                />
                <InsightLine
                  emoji="🔍"
                  label="Website Changes"
                  text={'"About Us" and careers page updates often signal growth phases and hiring intentions'}
                />
                <InsightLine
                  emoji="📊"
                  label="Annual Reports"
                  text="Forward-looking statements reveal planned investments and strategic priorities for the next 12-18 months"
                />
              </WhiteBox>
            </>
          }
          panelTitle="Context Impact on Sales Timing"
          panel={
            <>
              <p>
                <strong className="font-semibold">Positive triggers</strong> (funding, awards, expansion) create confidence and urgency for
                growth-enabling solutions
              </p>
              <p>
                <strong className="font-semibold">Challenge indicators</strong> (layoffs, cost-cutting mentions) drive need for efficiency
                and cost-reduction solutions
              </p>
              <p>
                <strong className="font-semibold">Neutral periods</strong> require relationship building and education before presenting
                solutions
              </p>
            </>
          }
        />
      );
    case "opportunities":
      return (
        <Shell
          k={k}
          title="Opportunity Analysis"
          badge="Buying Needs"
          left={
            <>
              <Heading icon={Target} color="text-green-600">
                Identified Business Patterns
              </Heading>
              <SourceBox
                title={`${lead.industry} growth pattern`}
                text={`${lead.size} ${lead.industry.toLowerCase()} organisations in ${lead.location.split(",")[0]} are investing in connectivity to support new services and sites.`}
              />
              <SourceBox
                title="Operational efficiency"
                text="Manual processes and fragmented communication tools create measurable cost-saving potential."
              />
              <div className="pt-2">
                <Heading icon={Lightbulb} color="text-yellow-500">
                  Potential Buying Needs
                </Heading>
              </div>
              <div className="space-y-2">
                <Dot color="bg-green-500" title={lead.productFit} text="Primary product fit based on firmographics and intent signals" />
                <Dot
                  color="bg-yellow-500"
                  title="Managed Security"
                  text="Growing data volumes increase compliance and protection requirements"
                />
                <Dot color="bg-red-500" title="Business Mobile" text="Field or multi-site teams need reliable mobile connectivity" />
              </div>
            </>
          }
          right={
            <>
              <Heading icon={Zap} color="text-purple-600">
                Opportunity Signals
              </Heading>
              <WhiteBox>
                <InsightLine
                  emoji="🎯"
                  label="Propensity"
                  text={`${lead.propensityScore}/100 with ${lead.intentLevel.toLowerCase()} intent — prioritise within this week's outreach`}
                />
                <InsightLine
                  emoji="💶"
                  label="Deal Size"
                  text={
                    lead.size === "Large"
                      ? "Estimated €60–90K annual contract value"
                      : lead.size === "Medium"
                        ? "Estimated €25–60K annual contract value"
                        : "Estimated €8–25K annual contract value"
                  }
                />
                <InsightLine emoji="⏱️" label="Timing" text="Budget planning typically opens in Q4 for the following year" />
              </WhiteBox>
            </>
          }
          panelTitle="Recommended Opportunity Approach"
          panel={
            <>
              <p>
                <strong className="font-semibold">Lead with outcomes</strong> — quantify savings and uptime before discussing products
              </p>
              <p>
                <strong className="font-semibold">Bundle</strong> {lead.productFit} with mobile and security for higher win rates
              </p>
            </>
          }
        />
      );
    case "competitors":
      return (
        <Shell
          k={k}
          title="Competitive Landscape"
          badge="Positioning"
          left={
            <>
              <Heading icon={BarChart3} color="text-purple-600">
                Likely Incumbents
              </Heading>
              <SourceBox
                title="Deutsche Telekom"
                text="Strong national coverage and brand trust; often bundled fixed + mobile contracts."
              />
              <SourceBox title="O2 Telefónica" text="Competitive mobile pricing; weaker managed-service and enterprise support offer." />
              <SourceBox title="1&1 Versatel" text="Price-led fibre offers for SMEs; limited IoT and mobile integration." />
            </>
          }
          right={
            <>
              <Heading icon={Zap} color="text-purple-600">
                Vodafone Differentiators
              </Heading>
              <WhiteBox>
                <InsightLine emoji="📶" label="Coverage" text="GigaCube and 5G Business coverage for sites without fibre" />
                <InsightLine emoji="🛠️" label="Managed Service" text="Single point of contact with SLA-backed business support" />
                <InsightLine emoji="🔗" label="Convergence" text="Fixed, mobile, IoT and cloud on one contract and invoice" />
              </WhiteBox>
            </>
          }
          panelTitle="Positioning Guidance"
          panel={
            <>
              <p>Confirm the current provider and contract end date before positioning against it.</p>
              <p>Avoid price-only comparisons — anchor on reliability, support and total cost of ownership.</p>
            </>
          }
        />
      );
    case "network":
      return (
        <Shell
          k={k}
          title="Stakeholder Network"
          badge="Relationships"
          left={
            <>
              <Heading icon={Users} color="text-indigo-600">
                Buying Committee
              </Heading>
              <SourceBox title={`${lead.contactName} — ${lead.contactTitle}`} text="Primary contact · Economic buyer / final sign-off" />
              <SourceBox title="IT / Operations Lead" text="Technical evaluator · validates integration and rollout" />
              <SourceBox title="Finance / Procurement" text="Budget owner · focuses on contract terms and ROI" />
            </>
          }
          right={
            <>
              <Heading icon={Zap} color="text-purple-600">
                Relationship Map
              </Heading>
              <WhiteBox>
                <InsightLine
                  emoji="🤝"
                  label="Warm paths"
                  text="Check shared connections on LinkedIn and existing Vodafone customers in the region"
                />
                <InsightLine
                  emoji="🏛️"
                  label="Associations"
                  text={`Local ${lead.industry.toLowerCase()} associations and IHK events are strong introduction channels`}
                />
              </WhiteBox>
            </>
          }
          panelTitle="Engagement Strategy"
          panel={
            <>
              <p>Multi-thread early: engage the technical evaluator in parallel with the decision maker.</p>
            </>
          }
        />
      );
    case "persona":
      return (
        <Shell
          k={k}
          title="Buyer Persona"
          badge="Priorities"
          left={
            <>
              <Heading icon={Users} color="text-orange-600">
                {lead.contactName}
              </Heading>
              <SourceBox title="Role" text={`${lead.contactTitle} at ${c}`} />
              <SourceBox title="Top priorities" text="Reliability, predictable costs, minimal disruption during change" />
              <SourceBox title="Likely objections" text="Switching effort, contract lock-in, past service experiences" />
            </>
          }
          right={
            <>
              <Heading icon={Zap} color="text-purple-600">
                Communication Preferences
              </Heading>
              <WhiteBox>
                <InsightLine emoji="✉️" label="Channel" text="Concise email first, followed by a short call" />
                <InsightLine emoji="🕑" label="Best time" text="Tuesday–Thursday, 10–11 AM or 2–3 PM" />
                <InsightLine emoji="🗣️" label="Tone" text="Professional, practical, evidence-led — in German where possible" />
              </WhiteBox>
            </>
          }
          panelTitle="Persona Messaging Tips"
          panel={
            <>
              <p>Use peer examples from {lead.industry.toLowerCase()} and concrete numbers; avoid technical jargon in the first touch.</p>
            </>
          }
        />
      );
    case "outreach":
      return (
        <Shell
          k={k}
          title="Outreach Plan"
          badge="Engagement"
          left={
            <>
              <Heading icon={MessageSquare} color="text-red-600">
                Suggested Sequence
              </Heading>
              <SourceBox title="Day 1 — Personalised email" text={`Reference ${c}'s recent activity and one quantified outcome.`} />
              <SourceBox title="Day 3 — LinkedIn connection" text={`Short note to ${lead.contactName} referencing the email.`} />
              <SourceBox title="Day 5 — Call" text="Use the call script; ask for a 15-minute discovery meeting." />
            </>
          }
          right={
            <>
              <Heading icon={Zap} color="text-purple-600">
                Ready-to-use Assets
              </Heading>
              <WhiteBox>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/sales-outreach?lead=${lead.id}`}
                    className="rounded-lg bg-[#E60000] px-3 py-2 text-xs font-medium text-white hover:bg-[#CC0000]"
                  >
                    Open Outreach Templates
                  </Link>
                  <Link
                    href={`/lead/${lead.id}/practice-call`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 hover:bg-slate-50"
                  >
                    <Mic className="h-3.5 w-3.5" /> Practice Call
                  </Link>
                  <Link
                    href="/talking-points"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 hover:bg-slate-50"
                  >
                    Talking Points
                  </Link>
                </div>
              </WhiteBox>
            </>
          }
          panelTitle="Before You Send"
          panel={
            <>
              <p>Replace every placeholder, verify claims and confirm consent/compliance requirements.</p>
            </>
          }
        />
      );
  }
}
