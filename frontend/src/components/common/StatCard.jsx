import { Card } from "@/components/ui/card";

/** KPI card used on Home: label + icon, big value, coloured change line. */
export function StatCard({ label, value, change, period, icon: Icon }) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-slate-500" />
      </div>
      <p className="mt-3 text-3xl font-bold leading-9 text-slate-900">{value}</p>
      <p className="mt-3 text-sm text-slate-500">
        <span className="text-green-600">{change}</span> from last {period}
      </p>
    </Card>
  );
}
