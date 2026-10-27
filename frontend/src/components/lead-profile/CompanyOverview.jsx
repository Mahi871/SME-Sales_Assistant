import { useState } from "react";
import { Building2, Check, Globe, Mail, MapPin, Phone, SquarePen, User, X } from "lucide-react";
import { useUpdateLead, queryClient } from "@/lib/api";
import { toast } from "@/components/ui/toast";

function Editable({ lead, field, icon, render, multiline }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(lead[field] ?? "");
  const update = useUpdateLead(lead.id);
  const save = () =>
    update.mutate(
      { [field]: value },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/leads", lead.id] });
          setEditing(false);
          toast({ title: "Lead updated" });
        },
      },
    );
  if (editing)
    return (
      <div className="flex items-center gap-2">
        {icon}
        {multiline ? (
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            rows={4}
            className="flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30"
          />
        ) : (
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
            className="h-8 flex-1 rounded-md border border-slate-300 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30"
          />
        )}
        <button onClick={save} className="rounded p-1 text-green-600 hover:bg-green-50" aria-label="Save">
          <Check className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            setValue(lead[field] ?? "");
            setEditing(false);
          }}
          className="rounded p-1 text-slate-500 hover:bg-slate-100"
          aria-label="Cancel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  if (multiline)
    return (
      <div>
        <div className="flex items-center justify-between">
          <h4 className="text-base font-medium text-slate-900">Description</h4>
          <button onClick={() => setEditing(true)} className="rounded p-1 text-slate-700 hover:bg-slate-100" aria-label="Edit description">
            <SquarePen className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-600">{lead.description || "No description yet."}</p>
      </div>
    );
  return (
    <div className="flex items-center gap-2 text-sm text-slate-900">
      {icon}
      <span className="ml-1">{render ? render(lead[field]) : lead[field] || <span className="text-slate-400">Not set</span>}</span>
      <button onClick={() => setEditing(true)} className="ml-2 rounded p-1 text-slate-700 hover:bg-slate-100" aria-label={`Edit ${field}`}>
        <SquarePen className="h-4 w-4" />
      </button>
    </div>
  );
}

const ic = "h-4 w-4 shrink-0 text-slate-500";

export function CompanyOverview({ lead }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h3 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
        <Building2 className="h-5 w-5 text-[#E60000]" /> Company Overview
      </h3>
      <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
        <Editable
          lead={lead}
          field="website"
          icon={<Globe className={ic} />}
          render={(v) =>
            v ? (
              <a href={v} target="_blank" rel="noreferrer" className="text-[#E60000] hover:underline">
                {v}
              </a>
            ) : (
              "Not set"
            )
          }
        />
        <Editable lead={lead} field="location" icon={<MapPin className={ic} />} render={(v) => v.split(",")[0]} />
        <Editable lead={lead} field="contactName" icon={<User className={ic} />} />
        <Editable lead={lead} field="email" icon={<Mail className={ic} />} />
        <Editable lead={lead} field="phone" icon={<Phone className={ic} />} />
      </div>
      <div className="mt-6 border-t border-slate-200 pt-6">
        <Editable lead={lead} field="description" multiline />
      </div>
    </div>
  );
}
