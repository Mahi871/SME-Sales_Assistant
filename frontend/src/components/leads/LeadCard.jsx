import { Link, useLocation } from "wouter";
import { Building2, Eye, MessageSquare } from "lucide-react";
import { IntentBadge, StatusBadge } from "./badges";
import { cn } from "@/lib/utils";

export function LeadCard({ lead, className }) {
  const [, navigate] = useLocation();
  return (
    <div
      data-testid={`lead-card-${lead.id}`}
      className={cn(
        "flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-6 py-[17px] shadow-sm transition-shadow hover:shadow-md",
        className,
      )}
    >
      <Building2 className="h-6 w-6 shrink-0 text-[#E60000]" strokeWidth={1.75} />
      <div className="ml-4 min-w-0 flex-1">
        <Link href={`/leads/${lead.id}`} className="block truncate text-base font-medium leading-6 text-slate-900 hover:text-[#E60000]">
          {lead.companyName}
        </Link>
        <p className="truncate text-sm leading-5 text-slate-500">
          {lead.size} • {lead.industry} • {lead.location}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <IntentBadge level={lead.intentLevel} />
          <StatusBadge status={lead.status} />
          <span className="text-xs text-slate-500">Score: {lead.propensityScore}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-6">
        <button
          onClick={() => navigate(`/leads/${lead.id}`)}
          className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-medium text-[#E60000] hover:bg-red-50"
          data-testid={`view-lead-${lead.id}`}
        >
          <Eye className="h-4 w-4" /> View
        </button>
        <button
          onClick={() => navigate(`/leads/${lead.id}?section=outreach`)}
          className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Open lead conversation"
        >
          <MessageSquare className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
