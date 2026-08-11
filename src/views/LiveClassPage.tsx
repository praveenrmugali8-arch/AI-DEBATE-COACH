"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Select, Input, HoverCard } from "@/components/ui";
import { Reveal, Stagger } from "@/components/Reveal";
import { LiveVideoRoom } from "@/components/live/LiveVideoRoom";

export function LiveClassPage() {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [stage, setStage] = useState<"setup" | "live">("setup");
  const [className, setClassName] = useState("");
  const [topic, setTopic] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [mode, setMode] = useState<"video" | "audio">("video");

  const myClasses = state.classes.filter((c) => c.educatorId === currentUser?.id);

  const startSession = () => {
    if (!className.trim() || !selectedClass) return toast("Class and session name required", "error");
    setStage("live");
    toast("Live video class started!", "success");
  };

  const cls = myClasses.find((c) => c.id === selectedClass);
  const students = (cls?.students
    .map((id) => state.users.find((u) => u.id === id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u)) || []);

  if (stage === "live" && currentUser) {
    return (
      <div className="flex h-[calc(100vh-8rem)] flex-col">
        <LiveVideoRoom
          title={className}
          subtitle={`${topic || cls?.name || "Class session"} · ${cls?.name || ""}`}
          participants={students}
          host={currentUser}
          onEnd={() => {
            setStage("setup");
            setClassName(""); setTopic(""); setSelectedClass("");
            toast("Live class ended", "info");
          }}
          variant="educator"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Live Video Class" subtitle="Host a real-time virtual debate class with video, chat, and speaker controls." actions={
        myClasses.length > 0 ? (
          <Button onClick={startSession}>🔴 Start live class</Button>
        ) : null
      } />

      <Stagger className="grid gap-5">
        <Card className="max-w-2xl">
          <div className="p-6">
            <Reveal><h3 className="text-lg font-semibold text-slate-900 dark:text-white">Start a live session</h3></Reveal>
            <div className="mt-4 space-y-4">
              <Reveal delay={60}>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Class</label>
                  <Select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                    <option value="">Select a class…</option>
                    {myClasses.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.students.length} students)</option>)}
                  </Select>
                </div>
              </Reveal>
              <Reveal delay={110}>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Session name</label>
                  <Input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. Unit 3 Live Debate" />
                </div>
              </Reveal>
              <Reveal delay={160}>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Debate topic</label>
                  <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="The debate question…" />
                </div>
              </Reveal>
              <Reveal delay={200}>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Mode</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[{ k: "video" as const, l: "🎥 Video" }, { k: "audio" as const, l: "🎧 Audio only" }].map((m) => (
                      <button key={m.k} onClick={() => setMode(m.k)} className={`rounded-xl border p-3 text-center text-sm font-medium transition-colors ${mode === m.k ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 dark:border-slate-700"}`}>{m.l}</button>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={240}><Button onClick={startSession} size="lg">🔴 Start live class</Button></Reveal>
            </div>
          </div>
        </Card>

        {/* Feature highlights */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { i: "🎥", t: "HD video tiles", d: "Simulated live video feeds" },
            { i: "💬", t: "Live chat", d: "Q&A and reactions" },
            { i: "✋", t: "Raise hand", d: "Queue students to speak" },
            { i: "🖥️", t: "Screen share", d: "Presentation canvas" },
          ].map((f, idx) => (
            <Reveal key={f.t} delay={idx * 70}>
              <HoverCard className="p-4">
                <div className="text-2xl">{f.i}</div>
                <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">{f.t}</p>
                <p className="text-xs text-slate-400">{f.d}</p>
              </HoverCard>
            </Reveal>
          ))}
        </div>
      </Stagger>

      {myClasses.length === 0 && (
        <Reveal delay={300}>
          <Card className="max-w-2xl p-6 text-sm text-slate-400">You need at least one class with students to start a live video session. Create a class first.</Card>
        </Reveal>
      )}
    </div>
  );
}
