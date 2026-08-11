"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Input, Select, Badge } from "@/components/ui";

const PREDEFINED_TOPICS = [
  "Should social media be banned for minors?",
  "Is universal basic income the future?",
  "Should remote work become the default?",
  "Are zoos ethical institutions?",
  "Should voting be mandatory?",
  "Does AI pose a threat to human jobs?",
  "Should school uniforms be required?",
  "Is space exploration worth the cost?",
];

export function PracticeSetup({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { addNotification } = useApp();
  const { toast } = useToast();
  const [topic, setTopic] = useState("");
  const [side, setSide] = useState<"proposition" | "opposition">("proposition");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [duration, setDuration] = useState(3);
  const [generating, setGenerating] = useState(false);

  const pickRandom = () => {
    setTopic(PREDEFINED_TOPICS[Math.floor(Math.random() * PREDEFINED_TOPICS.length)]);
  };

  const generateTopic = () => {
    setGenerating(true);
    setTimeout(() => {
      const ideas = [
        "Should governments implement a four-day work week?",
        "Is genetic engineering of crops a net positive?",
        "Should college education be entirely free?",
        "Do streaming platforms harm independent artists?",
        "Should autonomous vehicles be allowed on public roads?",
      ];
      setTopic(ideas[Math.floor(Math.random() * ideas.length)]);
      setGenerating(false);
      toast("AI generated a fresh topic for you", "success");
    }, 900);
  };

  const start = () => {
    const finalTopic = topic.trim() || "Random debate topic";
    addNotification({ title: "Practice session started", message: `Debating: ${finalTopic}`, type: "info", time: "Just now" });
    onNavigate("debate-room");
    // stash config for debate room
    if (typeof window !== "undefined") {
      window.localStorage.setItem("debate-config", JSON.stringify({ topic: finalTopic, side, difficulty, duration }));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="AI Debate Practice" subtitle="Configure your session and start debating with an AI opponent." />

      <div className="stagger grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="p-6">
            {/* Topic */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Debate topic</label>
              <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Enter a custom topic or pick below" />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={pickRandom}>🎲 Random topic</Button>
                <Button variant="outline" size="sm" onClick={generateTopic} loading={generating}>✨ AI generate topic</Button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="text-xs text-slate-400">Predefined:</span>
                {PREDEFINED_TOPICS.slice(0, 4).map((t) => (
                  <button key={t} onClick={() => setTopic(t)} className="rounded-lg bg-slate-100 px-3 py-1 text-xs text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-500/10">
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {/* Side */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Your side</label>
                <div className="grid grid-cols-2 gap-2">
                  <Selector active={side === "proposition"} onClick={() => setSide("proposition")} label="Proposition" icon="👍" />
                  <Selector active={side === "opposition"} onClick={() => setSide("opposition")} label="Opposition" icon="👎" />
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Difficulty</label>
                <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </div>
            </div>

            {/* Duration */}
            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Duration</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 5].map((d) => (
                  <Selector key={d} active={duration === d} onClick={() => setDuration(d)} label={`${d} min`} small />
                ))}
              </div>
            </div>

            <Button full size="lg" className="mt-6" onClick={start}>⚡ Start Practice</Button>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">How it works</h3>
            <ul className="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {[
                { i: "🎙️", t: "Speak your arguments aloud or read from notes." },
                { i: "🤖", t: "The AI opponent counters in real time." },
                { i: "📊", t: "Receive instant analysis across 8 skills." },
                { i: "🛡️", t: "Automatic logical fallacy detection." },
              ].map((s, idx) => (
                <li key={idx} className="flex gap-2.5"><span>{s.i}</span>{s.t}</li>
              ))}
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Tips for a great session</h3>
            <div className="mt-3 space-y-2">
              {["Pause between arguments", "Back claims with evidence", "Address the counterargument head-on"].map((t, i) => (
                <Badge key={i} variant="info" className="mr-1 mb-1">✓ {t}</Badge>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Selector({ active, onClick, label, icon, small }: { active: boolean; onClick: () => void; label: string; icon?: string; small?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border p-3 text-center transition-colors ${small ? "p-2.5" : ""} ${
        active
          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
          : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"
      }`}
    >
      {icon && <div className="text-xl">{icon}</div>}
      <p className={`font-medium text-slate-700 dark:text-slate-200 ${small ? "text-sm" : "text-sm"}`}>{label}</p>
    </button>
  );
}
