import { cn } from "@/lib/utils";

/** White header band used by the sidebar modules (Home, Leads, Insights, …). */
export function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="flex min-h-[89px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold leading-8 text-slate-900">{title}</h1>
        {subtitle && <p className="text-base leading-6 text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-4">{actions}</div>}
    </header>
  );
}

/** In-page title used by the secondary workflow screens (Opportunities, Outreach, …). */
export function PageTitle({ title, subtitle, actions, className }) {
  return (
    <div className={cn("mb-6 flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="text-3xl font-bold leading-9 text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-base leading-6 text-slate-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-3 pt-3">{actions}</div>}
    </div>
  );
}
