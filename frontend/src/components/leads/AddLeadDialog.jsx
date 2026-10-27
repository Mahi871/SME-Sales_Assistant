import { useState } from "react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { useCreateLead } from "@/lib/api";

const EMPTY = { companyName: "", industry: "Technology", size: "Small", location: "", contactName: "", email: "", phone: "", website: "" };

const INDUSTRIES = ["Technology", "Healthcare", "Retail", "Manufacturing", "Consulting", "Construction", "Logistics", "Finance"];

export function AddLeadDialog({ open, onOpenChange }) {
  const [form, setForm] = useState(EMPTY);
  const create = useCreateLead();
  const [, navigate] = useLocation();
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const submit = (e) => {
    e.preventDefault();
    if (!form.companyName.trim()) {
      toast({ title: "Company name is required", variant: "destructive" });
      return;
    }
    create.mutate(form, {
      onSuccess: (lead) => {
        toast({ title: "Lead created successfully", description: `${lead.companyName} has been added to your leads.` });
        setForm(EMPTY);
        onOpenChange(false);
        navigate("/leads");
      },
      onError: (err) => toast({ title: "Failed to create lead", description: String(err.message), variant: "destructive" }),
    });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
          <DialogDescription>Enter the company and contact details for the new prospect.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="companyName">Company Name *</Label>
            <Input
              id="companyName"
              value={form.companyName}
              onChange={(e) => set("companyName")(e.target.value)}
              placeholder="e.g. TechCorp GmbH"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Industry</Label>
              <Select value={form.industry} onValueChange={set("industry")} options={INDUSTRIES} />
            </div>
            <div className="grid gap-2">
              <Label>Company Size</Label>
              <Select value={form.size} onValueChange={set("size")} options={["Small", "Medium", "Large"]} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={form.location} onChange={(e) => set("location")(e.target.value)} placeholder="City, Country" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="website">Website</Label>
              <Input id="website" value={form.website} onChange={(e) => set("website")(e.target.value)} placeholder="https://" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contactName">Contact Name</Label>
              <Input id="contactName" value={form.contactName} onChange={(e) => set("contactName")(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => set("phone")(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => set("email")(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Creating…" : "Create Lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
