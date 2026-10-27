import { useState } from "react";
import { Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { request } from "@/lib/api";
import { AddLeadDialog } from "./AddLeadDialog";

/** "Add Lead" + "Import from Salesforce" header actions shared by Home and Leads. */
export function LeadActions() {
  const [open, setOpen] = useState(false);
  const importSf = async () => {
    const r = await request("POST", "/api/leads/import/salesforce");
    toast({ title: "Salesforce import (simulated)", description: r.message });
  };
  return (
    <>
      <Button onClick={() => setOpen(true)} data-testid="button-add-lead">
        <Plus /> Add Lead
      </Button>
      <Button variant="secondary" onClick={importSf} data-testid="button-import-salesforce">
        <Upload /> Import from Salesforce
      </Button>
      <AddLeadDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
