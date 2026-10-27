import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, Mic, Pause, Play, RotateCcw, Square } from "lucide-react";
import { useLead } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import NotFound from "./NotFound";

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** Lead-specific rehearsal. Recording is MOCK (as in the original): no audio is captured or stored. */
export default function LeadPracticeCall() {
  const { id } = useParams();
  const { data: lead, isLoading, isError } = useLead(id);
  const [state, setState] = useState("idle");
  const [secs, setSecs] = useState(0);
  const t = useRef();
  useEffect(() => {
    if (state !== "recording") return;
    t.current = window.setInterval(() => setSecs((s) => s + 1), 1000);
    return () => window.clearInterval(t.current);
  }, [state]);
  if (isLoading) return null;
  if (isError || !lead) return <NotFound />;
  const first = lead.contactName.replace("Dr. ", "").split(" ")[0];
  const shortName = lead.companyName.replace(/^Ambulante Pflege /, "");
  const industry = lead.industry.toLowerCase();
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6">
      <div className="mb-6 flex items-start gap-4">
        <Button asChild variant="ghost" className="mt-1 px-3">
          <Link href={`/leads/${lead.id}`}>
            <ArrowLeft /> <span className="ml-2">Back to Lead Profile</span>
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold leading-8 text-slate-900">Practice Call Recording</h1>
          <p className="text-base text-slate-500">Practice your call script for {shortName}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Call Script Reference</h2>
          <div className="mt-6 space-y-3">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <p className="text-sm font-medium text-blue-800">Opening</p>
              <p className="mt-1 text-sm leading-5 text-blue-700">
                Hi {first}, this is John Smith from Vodafone Business. I'm calling because I've been working with companies in {industry} to
                help them improve their connectivity and reduce operational costs.
              </p>
            </div>
            <div className="rounded-lg border border-green-200 bg-green-50 p-3">
              <p className="text-sm font-medium text-green-800">Value Proposition</p>
              <p className="mt-1 text-sm leading-5 text-green-700">
                We're typically seeing 30% cost reductions and significant productivity improvements with our 5G Enterprise and cloud
                solutions. Is connectivity and digital transformation something you're looking to optimize this year?
              </p>
            </div>
            <div className="rounded-lg border border-purple-200 bg-purple-50 p-3">
              <p className="text-sm font-medium text-purple-800">Close</p>
              <p className="mt-1 text-sm leading-5 text-purple-700">
                Would it be worth a brief 15-minute conversation to see if there's a fit? I have some time this week - what works better for
                you, Tuesday or Wednesday afternoon?
              </p>
            </div>
          </div>
          <div className="mt-4 border-t border-slate-200 pt-4">
            <p className="text-sm font-medium text-slate-900">Key Tips:</p>
            <ul className="mt-2 space-y-1 text-sm text-slate-500">
              {[
                "Speak slowly and clearly",
                "Pause after questions to allow response",
                "Use their name at least twice",
                "Sound enthusiastic but professional",
              ].map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Recording Studio</h2>
          <div className="mt-4 text-center font-mono text-4xl font-bold text-slate-900">{fmt(secs)}</div>
          {state !== "idle" && (
            <p className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-500">
              {state === "recording" && <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />}
              {state === "recording"
                ? "Recording (mock)"
                : state === "paused"
                  ? "Paused"
                  : "Recording stopped — mock session, no audio saved"}
            </p>
          )}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {state === "idle" && (
              <Button
                onClick={() => setState("recording")}
                className="h-11 w-[200px] bg-red-600 hover:bg-red-700"
                data-testid="button-start-recording"
              >
                <Mic /> Start Recording
              </Button>
            )}
            {state === "recording" && (
              <>
                <Button variant="outline" onClick={() => setState("paused")}>
                  <Pause /> Pause
                </Button>
                <Button onClick={() => setState("stopped")}>
                  <Square /> Stop
                </Button>
              </>
            )}
            {state === "paused" && (
              <>
                <Button variant="outline" onClick={() => setState("recording")}>
                  <Play /> Resume
                </Button>
                <Button onClick={() => setState("stopped")}>
                  <Square /> Stop
                </Button>
              </>
            )}
            {state === "stopped" && (
              <Button
                variant="outline"
                onClick={() => {
                  setSecs(0);
                  setState("idle");
                }}
              >
                <RotateCcw /> Reset
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
