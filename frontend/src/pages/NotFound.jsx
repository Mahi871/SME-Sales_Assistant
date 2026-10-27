import { AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-full w-full items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-md p-6">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <h1 className="text-2xl font-bold text-slate-900">404 Page Not Found</h1>
        </div>
        <p className="mt-4 text-sm text-slate-600">Did you forget to add the page to the router?</p>
      </Card>
    </div>
  );
}
