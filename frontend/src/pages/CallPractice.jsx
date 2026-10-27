import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Clock, MessageSquare, Mic, MicOff, Pause, Play, RotateCcw, Square, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const BASE = [
  {
    title: "Opening & Introduction",
    text: "Hi [Contact Name], this is [Your Name] from Vodafone Business Solutions.",
    tip: "Speak clearly, smile while talking, state your name and company confidently",
    secs: 5,
  },
  {
    title: "Reason for Calling",
    text: "I'm calling because I've been working with companies in your industry to help them overcome challenges with digital transformation and cloud infrastructure.",
    tip: "Reference their industry, show you understand their business context",
    secs: 8,
  },
  {
    title: "Social Proof",
    text: "In fact, I just helped a company similar to yours reduce their operational costs by 35% while improving their technology infrastructure.",
    tip: "Use specific metrics, make it relevant to their situation",
    secs: 6,
  },
  {
    title: "Permission to Continue",
    text: "I'd love to learn more about your current technology initiatives and see if there might be a fit. Do you have 2-3 minutes to chat?",
    tip: "Ask permission respectfully, specify the time commitment",
    secs: 7,
  },
  {
    title: "Response Handling",
    text: "[If yes]: 'Great! Tell me, what are your biggest challenges when it comes to digital transformation?'\n[If no]: 'I understand you're busy. Would next Tuesday at 10 AM work better for a quick conversation?'",
    tip: "Have ready responses for both yes and no, always respect their time",
    secs: 8,
  },
];

const EXTRA = {
  Beginner: [],
  Intermediate: [
    {
      title: "Objection Handling",
      text: "[If 'We already have a provider']: 'That makes sense — most of our customers did too. What would you improve about your current setup if you could?'",
      tip: "Acknowledge, then pivot with an open question",
      secs: 9,
    },
  ],
  Advanced: [
    {
      title: "Objection Handling",
      text: "[If 'Send me an email']: 'Happy to — so I send something relevant, what's the one connectivity issue costing your team the most time today?'",
      tip: "Turn the brush-off into a discovery question",
      secs: 9,
    },
    {
      title: "Close for Meeting",
      text: "'Based on what you've shared, a 20-minute session with our solutions architect would be worthwhile. Does Thursday at 2 PM or Friday at 10 AM suit you better?'",
      tip: "Offer two specific options — an alternative close",
      secs: 8,
    },
  ],
};

const MOCK_FEEDBACK = [
  "Clear, confident opening",
  "Good use of a specific metric in social proof",
  "Slow down slightly during the reason for calling",
  "Pause longer after asking for permission",
];

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function CallPractice() {
  const [mode, setMode] = useState("Beginner");
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [playPos, setPlayPos] = useState(0);
  const [compare, setCompare] = useState(false);
  const timer = useRef();
  const script = [...BASE, ...EXTRA[mode]];
  const total = script.reduce((s, x) => s + x.secs, 0);
  let acc = 0;
  const activeIdx = running ? script.findIndex((s) => (acc += s.secs) > elapsed) : -1;
  useEffect(() => {
    if (!running) return;
    timer.current = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(timer.current);
  }, [running]);
  useEffect(() => {
    if (running && elapsed >= total) finish();
  }, [elapsed, running, total]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(
      () =>
        setPlayPos((p) => {
          if (p + 1 >= elapsed) {
            setPlaying(false);
            return elapsed;
          }
          return p + 1;
        }),
      250,
    );
    return () => window.clearInterval(id);
  }, [playing, elapsed]);
  function finish() {
    setRunning(false);
    setDone(true);
    setScore(70 + Math.floor(Math.random() * 26)); // SIMULATED randomized score (mirrors original behaviour)
  }
  const start = () => {
    setElapsed(0);
    setDone(false);
    setScore(null);
    setPlayPos(0);
    setRunning(true);
  };
  const reset = () => {
    setRunning(false);
    setElapsed(0);
    setDone(false);
    setScore(null);
    setPlaying(false);
    setPlayPos(0);
  };
  const status = running ? `Recording… ${script[activeIdx]?.title ?? ""}` : done ? "Session complete" : "Ready to practice";
  return (
    <div className="p-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button asChild variant="outline" className="mt-1 px-3">
            <Link href="/sales-outreach">
              <ArrowLeft /> <span className="ml-2">Back to Outreach</span>
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold leading-9 text-slate-900">Call Script Practice</h1>
            <p className="mt-1 text-base text-slate-600">Practice your cold call delivery and get AI-powered feedback</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xl font-semibold text-slate-900">
          <Clock className="h-5 w-5" /> {fmt(elapsed)}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">
            <MessageSquare className="h-5 w-5" /> Call Script
          </h2>
          <p className="mt-6 text-base font-medium text-slate-900">Practice Mode</p>
          <div className="mt-3 flex gap-2">
            {["Beginner", "Intermediate", "Advanced"].map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  reset();
                }}
                disabled={running}
                className={cn(
                  "h-9 rounded-lg border px-3 text-sm font-medium",
                  m === mode ? "border-[#E60000] bg-[#E60000] text-white" : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50",
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="mt-6 space-y-4">
            {script.map((s, i) => (
              <div
                key={s.title}
                className={cn(
                  "rounded-lg border bg-slate-50 p-4 transition-colors",
                  i === activeIdx ? "border-[#E60000] bg-red-50" : "border-slate-200",
                )}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-slate-900">
                    {i + 1}. {s.title}
                  </h3>
                  <span className="text-xs text-slate-500">~{s.secs}s</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-5 text-slate-700">{s.text}</p>
                <p className="mt-2 rounded border border-yellow-200 bg-yellow-50 px-2 py-1.5 text-xs text-yellow-800">💡 Tip: {s.tip}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="outline">Cold Outreach</Badge>
            <Badge variant="outline">Technology Sector</Badge>
            <Badge variant="outline">60-90 seconds</Badge>
            <Button variant="ghost" size="sm" className="text-sm" onClick={() => setCompare((c) => !c)}>
              {compare ? "Hide Comparison" : "Show Comparison"}
            </Button>
          </div>
          {compare && (
            <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
              {["Beginner", "Intermediate", "Advanced"].map((m) => (
                <div key={m} className={cn("rounded-lg border p-3", m === mode ? "border-[#E60000]" : "border-slate-200")}>
                  <p className="font-semibold">{m}</p>
                  <p className="mt-1 text-slate-600">
                    {BASE.length + EXTRA[m].length} sections · ~{[...BASE, ...EXTRA[m]].reduce((s, x) => s + x.secs, 0)}s
                  </p>
                  <ul className="mt-1 list-disc pl-4 text-slate-600">
                    {EXTRA[m].map((x) => (
                      <li key={x.title}>{x.title}</li>
                    ))}
                    {!EXTRA[m].length && <li>Core 5-step structure</li>}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-2xl font-semibold leading-none tracking-tight text-slate-900">Practice Session</h2>
            <div
              className={cn(
                "mx-auto mt-6 flex h-16 w-16 items-center justify-center rounded-full border-4",
                running ? "animate-pulse border-red-300 text-[#E60000]" : "border-slate-200 text-slate-400",
              )}
            >
              {running ? <Mic className="h-6 w-6" /> : <MicOff className="h-6 w-6" />}
            </div>
            <Progress
              className="mt-4 h-3 bg-slate-100"
              value={playing ? (playPos / Math.max(elapsed, 1)) * 100 : (elapsed / total) * 100}
            />
            <p className="mt-3 text-center text-sm text-slate-600">{status}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {running ? (
                <Button onClick={finish}>
                  <Square /> Stop
                </Button>
              ) : (
                <Button onClick={start} data-testid="button-start-practice">
                  <Mic /> Start
                </Button>
              )}
              <Button
                variant="outline"
                disabled={!done || running}
                onClick={() => {
                  setPlayPos(0);
                  setPlaying((p) => !p);
                }}
                className="disabled:opacity-40"
              >
                {playing ? <Pause /> : <Play />} {playing ? "Pause" : "Play"}
              </Button>
            </div>
            <Button variant="outline" className="mt-4 w-full" onClick={reset}>
              <RotateCcw /> Reset Session
            </Button>
          </Card>

          {done && score !== null && (
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Feedback</h2>
                <Badge variant="yellow">Simulated</Badge>
              </div>
              <div className="mt-3 flex items-center gap-2 text-3xl font-bold text-slate-900">
                <Star className="h-6 w-6 fill-yellow-400 text-yellow-400" /> {score}
                <span className="text-base font-normal text-slate-500">/100</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Duration {fmt(elapsed)} · {mode} mode
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {MOCK_FEEDBACK.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="text-[#E60000]">•</span>
                    {f}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
