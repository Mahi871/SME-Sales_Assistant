import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export const TabsList = ({ className, ...p }) => (
  <TabsPrimitive.List
    className={cn("inline-flex h-10 items-center justify-center rounded-lg bg-slate-100 p-1 text-slate-500", className)}
    {...p}
  />
);

export const TabsTrigger = ({ className, ...p }) => (
  <TabsPrimitive.Trigger
    className={cn(
      "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm [&_svg]:size-4",
      className,
    )}
    {...p}
  />
);

export const TabsContent = ({ className, ...p }) => (
  <TabsPrimitive.Content className={cn("mt-2 focus-visible:outline-none", className)} {...p} />
);
