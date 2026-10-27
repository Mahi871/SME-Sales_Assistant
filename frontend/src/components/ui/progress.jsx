import { cn } from "@/lib/utils";

export const Progress = ({ value, className, barClassName }) => (
  <div className={cn("relative h-2 w-full overflow-hidden rounded-full bg-slate-200", className)}>
    <div
      className={cn("h-full rounded-full bg-[#E60000] transition-all", barClassName)}
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
  </div>
);
