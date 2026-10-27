import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;

export const DialogTrigger = DialogPrimitive.Trigger;

export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ className, children, ...p }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60" />
      <DialogPrimitive.Content
        className={cn(
          "fixed left-1/2 top-1/2 z-50 grid max-h-[90vh] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-xl border bg-white p-6 shadow-lg",
          className,
        )}
        {...p}
      >
        {children}
        <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export const DialogHeader = ({ className, ...p }) => <div className={cn("flex flex-col space-y-1.5", className)} {...p} />;

export const DialogFooter = ({ className, ...p }) => <div className={cn("flex justify-end gap-2", className)} {...p} />;

export const DialogTitle = ({ className, ...p }) => <DialogPrimitive.Title className={cn("text-lg font-semibold", className)} {...p} />;

export const DialogDescription = ({ className, ...p }) => (
  <DialogPrimitive.Description className={cn("text-sm text-slate-500", className)} {...p} />
);
