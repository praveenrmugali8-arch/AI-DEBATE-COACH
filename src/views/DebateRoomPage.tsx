"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { Button, Badge, Card, Progress } from "@/components/ui";
import { uid, updateState } from "@/lib/store";
import type { DebateSession, TranscriptEntry } from "@/lib/types";

type Phase = "intro" | "speaking" | "ai-turn" | "analysis";

const AI_RESPONSES = [
  {
    counter:"Counterargument: Your claim assumes a single cause, but the reality is more nuanced. Can you attribute the effect directly to your variable rather than correlation?",
    followUp:"Follow-up question: What evidence would change your mind, and how does that affect the strength of your position?",
    example:"Counter-example: Studies in comparable contexts show opposite results. How do you reconcile your position with those findings?",
  },
  {
    counter:"Counterargument: You're appealing to authority rather than demonstrating the reasoning behind that authority's conclusion.",
    example:"Counter-example: Historical precedent actually contradicts that assumption — consider how prior policies failed for the opposite reason.",
    followUp:"Follow-up: Can you quantify the cost or benefit to strengthen your claim beyond a qualitative assertion?",
  },
  {
    followUp:"Follow-up question: If we accept your premise, what's the mechanism by which it produces the outcome you describe?",
    counter:"Counterargument: Fair, but consider the incentive structures — wouldn't actors simply adapt and undermine the intended effect?",
    example:"Counter-example: Look at the adoption of similar measures elsewhere; outcomes varied wildly by implementation context.",
  },
];

const FALLACIES = [
  { type: "Ad hominem", explanation: "Attacking the person instead of the argument." },
  { type: "Straw man", explanation: "Misrepresenting an opponent's position to make it easier to attack." },
  { type: "False dilemma", explanation: "Presenting only two options when more exist." },
  { type: "Appeal to authority", explanation: "Relying on the status of an argument's source rather than its merit." },
  { type: "Slippery slope", explanation: "Asserting that one event inevitably leads to extreme outcomes." },
  { type: "Circular reasoning", explanation: "The conclusion is assumed within the premise." },
];

interface Config {
  topic: string;
  side: "proposition" | "opposition";
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: number;
}

export function DebateRoomPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { currentUser, addNotification } = useApp();
  const { toast } = useToast();
  const [config, setConfig] = useState<Config>({ topic: "Should social media be banned for minors?", side: "proposition", difficulty: "intermediate", duration: 3 });
  const [phase, setPhase] = useState<Phase>("intro");
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [input, setInput] = useState("");
  const [analysis, setAnalysis] = useState<DebateSession | null>(null);
  const [detectedFallacies, setDetectedFallacies] = useState<{ type: string; text: string; explanation: string }[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem("debate-config");
      if (raw) {
        try {
          setConfig(JSON.parse(raw));
        } catch {}
      }
    }
  }, []);

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const startSpeech = () => {
    setPhase("speaking");
    setSeconds(0);
    setPaused(false);
    stopTimer();
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= config.duration * 60) {
          if (timerRef.current) clearInterval(timerRef.current);
          triggerAiTurn();
          return s;
        }
        return s + 1;
      });
    }, 1000);
  };

  const togglePause = () => {
    setPaused((p) => {
      const next = !p;
      if (next && timerRef.current) clearInterval(timerRef.current);
      if (!next) {
        stopTimer();
        timerRef.current = setInterval(() => {
          setSeconds((s) => {
            if (s + 1 >= config.duration * 60) {
              stopTimer();
              triggerAiTurn();
              return s;
            }
            return s + 1;
          });
        }, 1000);
      }
      return next;
    });
  };

  const triggerAiTurn = () => {
    stopTimer();
    setPaused(false);
    const resp = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
    setPhase("ai-turn");
    setTranscript((t) => [
      ...t,
      { speaker: "ai", text: resp.counter, time: seconds },
      { speaker: "ai", text: resp.followUp, time: seconds + 2 },
    ]);
  };

  const submitStatement = () => {
    if (!input.trim()) return;
    setTranscript((t) => [...t, { speaker: "you", text: input.trim(), time: seconds }]);
    // detect fallacies
    const low = input.toLowerCase();
    const picked = FALLACIES.filter((f) => {
      if (f.type === "Ad hominem") return /\b(you\'re|you are|an idiot|stupid|dumb|ignorant)\b/.test(low);
      if (f.type === "Slippery slope") return /\b(if .* then.* will|next thing|eventually)\b/.test(low);
      if (f.type === "False dilemma") return /\b(either|or\b.*\bor\b|only two)\b/.test(low);
      if (f.type === "Appeal to authority") return /\b(expert|famous|doctor|professor|authority)\b/.test(low);
      if (f.type === "Straw man") return /\b(you want|you think|you believe)\b/.test(low);
      return false;
    }).map((f) => ({ type: f.type, text: input.trim(), explanation: f.explanation }));
    if (picked.length && detectedFallacies.length < 3) {
      setDetectedFallacies((prev) => [...prev, ...picked]);
      toast(`⚠️ ${picked[0].type} detected`, "warning");
    }
    setInput("");
  };

  const endSpeech = () => {
    stopTimer();
    computeAnalysis();
  };

  const computeAnalysis = () => {
    // Generate deterministic pseudo-analysis
    const scores = () => 60 + Math.round(((seconds + transcript.length * 7) % 40));
    const confidence = Math.min(98, 55 + transcript.length * 6 + (seconds % 20));
    const pace = Math.min(98, 50 + (transcript.length * 4) % 40);
    const eyeContact = Math.min(95, 45 + seconds % 30);
    const logic = Math.min(98, 60 + (transcript.length * 5) % 35);
    const evidence = Math.min(95, 55 + (transcript.length * 5) % 30);
    const rebuttal = Math.min(95, 50 + detectedFallacies.length * 10 % 35);
    const delivery = Math.min(95, 52 + (seconds % 30));
    const overall = Math.round((confidence + pace + eyeContact + logic + evidence + rebuttal + delivery) / 7);

    const session: DebateSession = {
      id: uid("sess"),
      userId: currentUser?.id || "",
      topic: config.topic,
      side: config.side,
      difficulty: config.difficulty,
      duration: config.duration,
      date: new Date().toISOString(),
      durationUsed: seconds,
      score: overall,
      confidence, pace, eyeContact, logic, evidence, rebuttal, delivery,
      analysis: {
        argumentStrength: scores(), evidenceQuality: evidence, logic,
        confidence, speakingPace: pace, fillerWords: Math.round(Math.random() * 20),
        relevance: scores(), rebuttalQuality: rebuttal,
      },
      transcript: [...transcript],
      aiResponse: AI_RESPONSES[0].counter,
      feedback: "Solid structure with clear claims. Your evidence improves with each round — keep anchoring arguments in concrete data and vary your pace during rebuttals.",
      strengths: ["Strong structure", "Improving evidence use", "Confident tone"],
      weaknesses: ["Watch filler words", "Expand rebuttal depth", "Scan the audience more"],
      recommendations: [
        "Pause two seconds after each key argument.",
        "Add one statistic before your central claim.",
        "Signpost before each rebuttal.",
      ],
      fallacies: detectedFallacies,
    };

    updateState((prev) => ({ ...prev, sessions: [...prev.sessions, session] }));
    setAnalysis(session);
    setPhase("analysis");
    if (currentUser) addNotification({ title: "AI feedback ready", message: "Your debate report is available in your history.", type: "success" });
    toast("Analysis complete!", "success");
  };

  const nextRound = () => {
    stopTimer();
    startSpeech();
  };

  const exit = () => {
    stopTimer();
    onNavigate("dashboard");
  };

  const ratio = seconds / (config.duration * 60);

  // ---------- RENDER ----------
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">{config.topic}</h1>
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge variant="violet">{config.side === "proposition" ? "Proposition" : "Opposition"}</Badge>
            <Badge>{config.difficulty}</Badge>
            <Badge variant="info">{config.duration} min</Badge>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-slate-900 px-4 py-2 font-mono text-lg font-bold text-white dark:bg-slate-800">
            {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
          </div>
          <Button variant="ghost" onClick={exit}>Exit</Button>
        </div>
      </div>

      <Progress value={ratio * 100} color={ratio > 0.8 ? "bg-rose-500" : "bg-indigo-500"} />

      {phase === "intro" && (
        <Card className="p-8 text-center">
          <div className="animate-glow mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-4xl">🎙️</div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Ready to debate?</h2>
          <div className="mx-auto mt-3 grid max-w-xl grid-cols-1 gap-3 text-left sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"><p className="text-2xl">😀</p><p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">You — Speaker</p><p className="text-xs text-slate-400">State your arguments, respond to counters.</p></div>
            <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"><p className="text-2xl">🤖</p><p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">AI Opponent</p><p className="text-xs text-slate-400">Counterarguments, follow-ups, counter-examples.</p></div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={startSpeech}>🎙️ Start speaking</Button>
          </div>
        </Card>
      )}

      {(phase === "speaking" || phase === "ai-turn") && (
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Live transcript</span>
              {phase === "ai-turn" && <Badge variant="violet">AI speaking…</Badge>}
            </div>
            <div className="max-h-[340px] space-y-3 overflow-y-auto p-4">
              {transcript.length === 0 && <p className="text-sm text-slate-400">Start speaking or type your argument to begin.</p>}
              {transcript.map((t, i) => (
                <div key={i} className={`animate-fade-up flex gap-2.5 ${t.speaker === "you" ? "flex-row-reverse" : ""}`}>
                  <div className={`mt-1 font-bold ${t.speaker === "ai" ? "text-violet-500" : "text-indigo-500"}`}>{t.speaker === "ai" ? "🤖" : "😀"}</div>
                  <div className={`max-w-[80%] rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm ${
                    t.speaker === "ai" ? "bg-violet-50 text-violet-900 dark:bg-violet-500/10 dark:text-violet-200" : "bg-indigo-50 text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200"
                  }`}>
                    <p className="text-[11px] font-semibold opacity-60">{t.speaker === "ai" ? "AI Opponent" : "You"}</p>
                    <p className="mt-0.5">{t.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 p-4 dark:border-slate-800">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submitStatement()}
                  placeholder="Type your argument here…"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <Button onClick={submitStatement}>Send</Button>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="p-4">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Controls</h3>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {phase === "speaking" ? (
                  <>
                    <Button variant="secondary" onClick={togglePause}>{paused ? "▶ Resume" : "⏸ Pause"}</Button>
                    <Button variant="destructive" onClick={endSpeech}>⏹ End speech</Button>
                  </>
                ) : (
                  <Button full size="lg" onClick={nextRound} className="col-span-2">→ Next round</Button>
                )}
              </div>
              {phase === "ai-turn" && <p className="mt-3 text-xs text-slate-400">The AI has responded. Reply to its counterargument.</p>}
            </Card>

            {detectedFallacies.length > 0 && (
              <Card className="p-4">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">🛡️ Fallacies detected</h3>
                <div className="mt-2 space-y-2">
                  {detectedFallacies.map((f, i) => (
                    <div key={i} className="rounded-lg bg-amber-50 p-2.5 text-xs dark:bg-amber-500/10">
                      <p className="font-semibold text-amber-700 dark:text-amber-300">{f.type}</p>
                      <p className="mt-0.5 text-amber-700/80 dark:text-amber-200/70">{f.explanation}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {phase === "analysis" && analysis && (
        <AnalysisReport session={analysis} onNext={() => { setTranscript([]); setDetectedFallacies([]); setPhase("intro"); onNavigate("practice"); }} onHistory={() => onNavigate("history")} />
      )}
    </div>
  );
}

function AnalysisReport({ session, onNext, onHistory }: { session: DebateSession; onNext: () => void; onHistory: () => void }) {
  const metrics = [
    { l: "Argument strength", v: session.analysis.argumentStrength },
    { l: "Evidence quality", v: session.analysis.evidenceQuality },
    { l: "Logic", v: session.analysis.logic },
    { l: "Confidence", v: session.analysis.confidence },
    { l: "Speaking pace", v: session.analysis.speakingPace },
    { l: "Filler words", v: Math.max(5, 100 - session.analysis.fillerWords * 3) },
    { l: "Relevance", v: session.analysis.relevance },
    { l: "Rebuttal quality", v: session.analysis.rebuttalQuality },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="relative">
          <div className="flex h-28 w-28 items-center justify-center rounded-full border-8 border-double" style={{ borderColor: session.score >= 80 ? "#6366f1" : session.score >= 65 ? "#8b5cf6" : "#f43f5e" }}>
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{session.score}</span>
          </div>
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Overall score</h2>
        <p className="mt-1 max-w-lg text-sm text-slate-500 dark:text-slate-400">{session.feedback}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button onClick={onNext}>🔄 New practice</Button>
          <Button variant="outline" onClick={onHistory}>View history</Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">AI analysis breakdown</h3>
          <div className="mt-4 space-y-3">
            {metrics.map((m) => (
              <div key={m.l}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-300">{m.l}</span>
                  <span className="font-semibold text-slate-800 dark:text-white">{m.v}</span>
                </div>
                <Progress value={m.v} color={m.v >= 80 ? "bg-emerald-500" : m.v >= 65 ? "bg-indigo-500" : "bg-rose-500"} />
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">✓ Strengths</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-emerald-600 dark:text-emerald-400">
              {session.strengths.map((s) => <li key={s}>• {s}</li>)}
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Improve</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-rose-600 dark:text-rose-400">
              {session.weaknesses.map((s) => <li key={s}>• {s}</li>)}
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Recommendations</h3>
            <ol className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
              {session.recommendations.map((r, i) => <li key={i}>{i + 1}. {r}</li>)}
            </ol>
          </Card>
        </div>
      </div>

      {session.fallacies.length > 0 && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">🛡️ Logical fallacies detected</h3>
          <div className="mt-3 space-y-3">
            {session.fallacies.map((f, i) => (
              <div key={i} className="rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-500/10">
                <p className="font-semibold text-amber-700 dark:text-amber-300">{f.type}</p>
                <p className="mt-0.5 text-amber-700/80">{f.text}</p>
                <p className="mt-1 text-xs text-amber-700/70">💡 {f.explanation}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
