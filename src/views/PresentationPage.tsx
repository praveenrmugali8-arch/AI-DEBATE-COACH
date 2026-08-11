"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Select, Badge, Progress, Modal } from "@/components/ui";
import { MetricPieChart } from "@/components/charts";
import { uid, updateState } from "@/lib/store";
import type { Presentation } from "@/lib/types";

type MediaType = "video" | "audio" | "upload" | "recorded";

export function PresentationPage() {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<MediaType>("upload");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<Presentation | null>(null);
  const [filePicked, setFilePicked] = useState(false);

  const myPresentations = state.presentations.filter((p) => p.userId === currentUser?.id);

  const handleAnalyze = () => {
    if (!filePicked && type !== "recorded") {
      toast("Please upload a file or pick a source first", "error");
      return;
    }
    if (!title.trim()) {
      toast("Give your presentation a title", "error");
      return;
    }
    setAnalyzing(true);
    setTimeout(() => {
      const rand = () => 62 + Math.round(Math.random() * 30);
      const p: Presentation = {
        id: uid("pres"),
        userId: currentUser?.id || "",
        title: title.trim(),
        type,
        duration: "4:32",
        date: new Date().toISOString(),
        overallScore: rand(),
        delivery: { confidence: rand(), pace: rand(), volume: rand(), pauses: rand(), fillerWords: 100 - rand() },
        communication: { clarity: rand(), engagement: rand(), structure: rand(), audienceConnection: rand() },
        visual: { eyeContact: rand(), posture: rand(), facialExpression: rand(), gestures: rand() },
        content: { logic: rand(), evidence: rand(), structure: rand(), argumentQuality: rand() },
        strengths: ["Clear opening", "Strong pacing", "Confident delivery"],
        weaknesses: ["Occasional filler words", "Monitor eye contact", "Use more visuals"],
        recommendations: ["Pause after key stats", "Add a diagram for the data section", "Scan the room in thirds"],
      };
      updateState((prev) => ({ ...prev, presentations: [p, ...prev.presentations] }));
      setResult(p);
      setAnalyzing(false);
      toast("Presentation analyzed!", "success");
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Presentation Analysis" subtitle="Upload a video, audio, or record live to get detailed AI feedback on your delivery." />

      <Card>
        <div className="p-6">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">New analysis</h3>
          <div className="mt-4 grid gap-4">
            <Input label="Presentation title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Climate Change Speech" />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Source type</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([
                  { k: "video", l: "🎬 Video" },
                  { k: "audio", l: "🎧 Audio" },
                  { k: "upload", l: "📁 Upload" },
                  { k: "recorded", l: "🎙️ Record" },
                ] as const).map((t) => (
                  <button key={t.k} onClick={() => { setType(t.k); if (t.k === "recorded") setFilePicked(true); }} className={`rounded-xl border p-3 text-center text-sm font-medium transition-colors ${type === t.k ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 dark:border-slate-700"}`}>{t.l}</button>
                ))}
              </div>
              {!filePicked && type !== "recorded" && (
                <div className="mt-3 flex items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-6 text-center dark:border-slate-700">
                  <button onClick={() => setFilePicked(true)} className="flex flex-col items-center gap-1 text-sm text-slate-400 hover:text-indigo-500">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" /></svg>
                    Click to upload file
                  </button>
                </div>
              )}
              {filePicked && <Badge variant="success" className="mt-2">✓ File attached</Badge>}
            </div>
            <Button onClick={handleAnalyze} loading={analyzing} size="lg">🎬 Start Analysis {analyzing && "…"}</Button>
          </div>
        </div>
      </Card>

      {result && <AnalysisResult result={result} onClose={() => setResult(null)} />}

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Previous analyses</h2>
        {myPresentations.length === 0 ? (
          <Card className="p-6 text-center text-sm text-slate-400">No presentation analyses yet.</Card>
        ) : (
          <div className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {myPresentations.map((p) => (
              <Card key={p.id} className="hover-lift p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{p.title}</p>
                  <Badge variant={p.overallScore >= 80 ? "success" : p.overallScore >= 65 ? "info" : "destructive"}>{p.overallScore}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-400 capitalize">{p.type} · {p.duration} · {new Date(p.date).toLocaleDateString()}</p>
                <button onClick={() => setResult(p)} className="mt-3 w-full rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300">View report</button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AnalysisResult({ result, onClose }: { result: Presentation; onClose: () => void }) {
  const cats = [
    { name: "Delivery", color: "#6366f1", score: Math.round((result.delivery.confidence + result.delivery.pace + result.delivery.volume) / 3) },
    { name: "Communication", color: "#8b5cf6", score: Math.round((result.communication.clarity + result.communication.engagement + result.communication.structure) / 3) },
    { name: "Visual", color: "#0ea5e9", score: Math.round((result.visual.eyeContact + result.visual.posture + result.visual.gestures) / 3) },
    { name: "Content", color: "#10b981", score: Math.round((result.content.logic + result.content.evidence + result.content.structure) / 3) },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Analysis report</CardTitle>
        <button onClick={onClose} className="text-xs font-medium text-indigo-600 hover:underline">Close</button>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 p-6 dark:bg-slate-800">
            <p className="text-5xl font-bold text-slate-900 dark:text-white">{result.overallScore}</p>
            <p className="mt-1 text-sm text-slate-400">Overall score</p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {result.strengths.map((s) => <Badge key={s} variant="success">✓ {s}</Badge>)}
            </div>
          </div>
          <div className="lg:col-span-2">
            <MetricPieChart data={cats.map((c) => ({ name: c.name, value: c.score, color: c.color }))} />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            { title: "Delivery", m: result.delivery },
            { title: "Communication", m: result.communication },
            { title: "Visual", m: result.visual },
            { title: "Content", m: result.content },
          ].map((c) => (
            <div key={c.title} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{c.title}</p>
              <div className="mt-2 space-y-2">
                {Object.entries(c.m).map(([k, v]) => (
                  <div key={k}>
                    <div className="flex justify-between text-xs capitalize"><span className="text-slate-500">{k}</span><span>{v}</span></div>
                    <Progress value={v} color="bg-indigo-500" className="h-1.5" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-emerald-50 p-3 text-sm dark:bg-emerald-500/10">
            <p className="font-semibold text-emerald-700">Strengths</p>
            {result.strengths.map((s) => <li key={s} className="text-emerald-600">{s}</li>)}
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-500/10">
            <p className="font-semibold text-amber-700">Recommendations</p>
            {result.recommendations.map((s, i) => <li key={i} className="text-amber-700">{s}</li>)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
