import { useState } from "react";
import { Link } from "wouter";
import { Check, Database, FileSpreadsheet, Loader2, Plus, Upload, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { useCreateLead } from "@/lib/api";
import { cn } from "@/lib/utils";

/** SIMULATED look-alike generation: derives prospects from the uploaded file's
 *  industries/locations. No external enrichment service is called. */
const SEED_NAMES = ["Nordlicht", "Rheinwerk", "Alpen", "Hanse", "Elbtal", "Taunus", "Spree", "Main", "Mosel", "Harz"];

const SUFFIX = {
  Healthcare: "Pflegedienst GmbH",
  Retail: "Handel GmbH",
  Manufacturing: "Werke GmbH & Co. KG",
  Consulting: "Beratung GmbH",
  Construction: "Bau GmbH",
  Technology: "Systems GmbH",
};

function generate(rows) {
  const industries = [...new Set(rows.map((r) => r.industry || r.Industry).filter(Boolean))];
  const cities = [...new Set(rows.map((r) => (r.location || r.Location || r.city || r.City || "").split(",")[0]).filter(Boolean))];
  const inds = industries.length ? industries : ["Healthcare", "Retail", "Manufacturing"];
  const locs = cities.length ? cities : ["Hamburg", "Köln", "Stuttgart"];
  return SEED_NAMES.slice(0, Math.min(8, Math.max(4, rows.length))).map((n, i) => {
    const ind = inds[i % inds.length];
    return {
      companyName: `${n} ${SUFFIX[ind] ?? "GmbH"}`,
      industry: ind,
      location: `${locs[i % locs.length]}, Germany`,
      size: ["Small", "Medium", "Large"][i % 3],
      match: 94 - i * 4,
      reason: `Similar ${ind.toLowerCase()} profile and region to your uploaded leads`,
    };
  });
}

function parseCsv(text) {
  const [head, ...lines] = text.split(/\r?\n/).filter((l) => l.trim());
  if (!head) return [];
  const keys = head.split(/[,;]/).map((k) => k.trim().replace(/^"|"$/g, ""));
  return lines.map((l) => Object.fromEntries(l.split(/[,;]/).map((v, i) => [keys[i], v.trim().replace(/^"|"$/g, "")])));
}

const CONNECTORS = [
  { name: "Salesforce CRM", desc: "Import accounts and leads from Salesforce" },
  { name: "HubSpot", desc: "Import contacts and companies from HubSpot" },
  { name: "LinkedIn Sales Navigator", desc: "Import saved lead lists" },
];

export default function GenerateProspects() {
  const [mode, setMode] = useState("upload");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState(null);
  const [added, setAdded] = useState(new Set());
  const create = useCreateLead();
  const onFile = (e) => {
    const f = e.target.files?.[0] ?? null;
    if (f && f.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum size is 10MB.", variant: "destructive" });
      e.target.value = "";
      return;
    }
    setFile(f);
    setResults(null);
  };
  const run = async () => {
    if (!file) return;
    setBusy(true);
    const rows = file.name.endsWith(".csv") ? parseCsv(await file.text()) : [];
    await new Promise((r) => setTimeout(r, 1200));
    setResults(generate(rows));
    setBusy(false);
    toast({ title: "Prospects generated", description: `Analysed ${rows.length || "your"} lead rows from ${file.name}.` });
  };
  const add = (p) =>
    create.mutate(
      {
        companyName: p.companyName,
        industry: p.industry,
        location: p.location,
        size: p.size,
        propensityScore: p.match - 10,
        intentLevel: "Medium",
      },
      {
        onSuccess: () => {
          setAdded((s) => new Set(s).add(p.companyName));
          toast({ title: "Lead created successfully", description: p.companyName });
        },
      },
    );
  const Option = ({ value, icon: Icon, title, text }) => (
    <button
      onClick={() => setMode(value)}
      className={cn(
        "flex flex-col items-center rounded-xl border-2 px-6 py-8 text-center transition-colors",
        mode === value ? "border-[#E60000]" : "border-slate-200 hover:border-slate-300",
      )}
      data-testid={`source-${value}`}
    >
      <Icon className="h-11 w-11 text-[#E60000]" strokeWidth={1.75} />
      <span className="mt-6 text-base font-semibold text-slate-900">{title}</span>
      <span className="mt-2 text-sm text-slate-500">{text}</span>
      {mode === value && <Check className="mt-3 h-5 w-5 text-[#E60000]" />}
    </button>
  );
  return (
    <>
      <PageHeader
        title="Generate Prospects"
        subtitle="Upload your lead data or connect to external sources to generate similar prospects"
      />
      <div className="space-y-6 p-6">
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
            <Upload className="h-5 w-5 text-[#E60000]" /> Data Source Selection
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <Option
              value="upload"
              icon={FileSpreadsheet}
              title="Upload File"
              text="Upload Excel or CSV files with your existing lead data"
            />
            <Option
              value="connect"
              icon={Database}
              title="Connect Data Source"
              text="Import data from CRM systems like Salesforce, HubSpot, etc."
            />
          </div>
        </Card>

        {mode === "upload" ? (
          <Card className="p-6">
            <h2 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Upload Lead File</h2>
            <label className="mt-6 block text-sm font-medium text-slate-900" htmlFor="lead-file">
              Select Excel or CSV file
            </label>
            <input
              id="lead-file"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={onFile}
              className="mt-3 block h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 file:mr-2 file:h-full file:cursor-pointer file:border-0 file:bg-transparent file:px-4 file:text-sm file:font-medium file:text-slate-900"
              data-testid="input-lead-file"
            />
            <p className="mt-3 text-xs text-slate-500">Supported formats: .xlsx, .xls, .csv (Max 10MB)</p>
            <Button
              className="mt-4 h-10 w-full disabled:bg-red-400 disabled:opacity-100"
              disabled={!file || busy}
              onClick={run}
              data-testid="button-generate"
            >
              {busy ? <Loader2 className="animate-spin" /> : <Zap />} Upload & Generate Prospects
            </Button>
          </Card>
        ) : (
          <Card className="p-6">
            <h2 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Connect Data Source</h2>
            <div className="mt-6 space-y-3">
              {CONNECTORS.map((c) => (
                <div key={c.name} className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.desc}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      toast({
                        title: "Connection not available",
                        description: `${c.name} integration is simulated in this replica. Manage sources in Data Source Management.`,
                      })
                    }
                  >
                    Connect
                  </Button>
                </div>
              ))}
              <p className="text-xs text-slate-500">
                Manage existing connections in{" "}
                <Link href="/data-sources" className="text-[#E60000] hover:underline">
                  Data Source Management
                </Link>
                .
              </p>
            </div>
          </Card>
        )}

        {results && (
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Similar Prospects ({results.length})</h2>
              <Badge variant="yellow">Simulated results</Badge>
            </div>
            <div className="mt-6 divide-y divide-slate-100">
              {results.map((p) => (
                <div key={p.companyName} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium">{p.companyName}</p>
                    <p className="text-xs text-slate-500">
                      {p.size} • {p.industry} • {p.location} — {p.reason}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="green">{p.match}% match</Badge>
                    <Button
                      size="sm"
                      variant={added.has(p.companyName) ? "outline" : "default"}
                      disabled={added.has(p.companyName)}
                      onClick={() => add(p)}
                    >
                      {added.has(p.companyName) ? (
                        <>
                          <Check /> Added
                        </>
                      ) : (
                        <>
                          <Plus /> Add to Leads
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
