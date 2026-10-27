import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

let items = [];

const listeners = new Set();

const emit = () => listeners.forEach((l) => l(items));

export function toast(t) {
  const id = Date.now() + Math.random();
  items = [...items, { ...t, id }].slice(-3);
  emit();
  setTimeout(() => {
    items = items.filter((i) => i.id !== id);
    emit();
  }, 4000);
}

export function Toaster() {
  const [list, setList] = React.useState(items);
  React.useEffect(() => {
    listeners.add(setList);
    return () => void listeners.delete(setList);
  }, []);
  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {list.map((t) => (
        <ToastPrimitive.Root
          key={t.id}
          open
          onOpenChange={(o) => {
            if (!o) {
              items = items.filter((i) => i.id !== t.id);
              emit();
            }
          }}
          className={cn(
            "relative flex w-full items-start justify-between gap-3 rounded-lg border p-4 pr-8 shadow-lg",
            t.variant === "destructive" ? "border-red-600 bg-red-600 text-white" : "border-slate-200 bg-white text-slate-900",
          )}
        >
          <div className="grid gap-1">
            <ToastPrimitive.Title className="text-sm font-semibold">{t.title}</ToastPrimitive.Title>
            {t.description && <ToastPrimitive.Description className="text-sm opacity-90">{t.description}</ToastPrimitive.Description>}
          </div>
          <ToastPrimitive.Close className="absolute right-2 top-2 opacity-60 hover:opacity-100">
            <X className="h-4 w-4" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport className="fixed bottom-0 right-0 z-[100] flex w-full max-w-[420px] flex-col gap-2 p-4" />
    </ToastPrimitive.Provider>
  );
}
