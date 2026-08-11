"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Progress } from "@/components/ui";
import { updateState } from "@/lib/store";

const LESSONS: Record<string, { title: string; content: string; concept: string }[]> = {
  "Critical Thinking": [
    { title: "Spotting the Straw Man", content: "The straw man fallacy misrepresents an opposing argument to make it easier to defeat. To avoid it, accurately restate your opponent's position before rebutting it.", concept: "Straw man" },
    { title: "Evidence Hierarchies", content: "Not all evidence is equal. A randomized trial outweighs an anecdote. Learn to rank sources from expert opinion up through meta-analyses.", concept: "Evidence" },
    { title: "Causal Reasoning", content: "Correlation is not causation. Ask: is there a plausible mechanism? Could a third variable explain the connection?", concept: "Causation" },
    { title: "Cost-Benefit Framing", content: "Frame policy arguments in terms of tradeoffs: what is gained, what is lost, and who bears the cost?", concept: "Tradeoffs" },
  ],
  "Argument Building": [
    { title: "Claim-Evidence-Warrant", content: "Every strong argument contains a claim (assertion), evidence (support), and warrant (reasoning linking evidence to claim).", concept: "CEW" },
    { title: "Signposting", content: "Use transitions like 'First,' 'Most importantly,' and 'In conclusion' to guide your audience through your case.", concept: "Structure" },
    { title: "Constructing a Case", content: "An argumentative case organizes multiple claims into a logical whole with a clear thesis and building momentum.", concept: "Case" },
  ],
  "Presentation Delivery": [
    { title: "Vocal Variety", content: "Vary pitch, pace, and volume to emphasize key points and keep your audience engaged.", concept: "Voice" },
    { title: "Controlled Pauses", content: "Pausing after important claims signals confidence and gives your audience time to digest.", concept: "Pause" },
    { title: "Body Language", content: "Open posture, purposeful gestures, and sustained eye contact project authority.", concept: "Presence" },
  ],
  "Cross-questioning": [
    { title: "The Socratic Pivot", content: "Turn a hostile question into an opportunity to reinforce your case by redirecting toward your evidence.", concept: "Pivot" },
    { title: "Handling Bad Faith", content: "When attacked unfairly, name the move calmly, then return to your strongest supporting point.", concept: "Resilience" },
  ],
};

export function LearningPage() {
  const { state, currentUser } = useApp();
  const { toast } = useToast();
  const [active, setActive] = useState<string | null>(null);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const tracks = state.tracks;

  const markComplete = (trackTitle: string) => {
    setCompleted((c) => ({ ...c, [trackTitle]: true }));
    updateState((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) =>
        t.title === trackTitle && t.lessonsCompleted < t.totalLessons
          ? { ...t, lessonsCompleted: t.lessonsCompleted + 1, progress: Math.min(100, Math.round(((t.lessonsCompleted + 1) / t.totalLessons) * 100)) }
          : t
      ),
    }));
    toast("Lesson completed! 🎉", "success");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Learning" subtitle="Build debate mastery through guided tracks." />

      <div className="stagger grid gap-5 lg:grid-cols-2">
        {tracks.map((t) => {
          const lessons = LESSONS[t.title] || [];
          return (
            <Card key={t.id} className="hover-lift">
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 text-2xl">{t.icon}</div>
                <div className="flex-1">
                  <CardTitle>{t.title}</CardTitle>
                  <div className="mt-0.5 flex items-center gap-2">
                    <Badge variant="violet">{t.level}</Badge>
                    <span className="text-xs text-slate-400">{t.lessonsCompleted}/{t.totalLessons} lessons</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.description}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Progress value={t.progress} className="flex-1" color="bg-indigo-500" />
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t.progress}%</span>
                </div>

                <div className="mt-4 space-y-2">
                  {lessons.slice(0, 3).map((l) => (
                    <button key={l.title} onClick={() => setActive(t.title)} className="flex w-full items-center gap-2 rounded-lg border border-slate-100 p-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60">
                      <span className="text-xs">📘</span>{l.title}
                    </button>
                  ))}
                </div>

                <Button variant="outline" full className="mt-3" onClick={() => setActive(t.title)}>Open track lessons</Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setActive(null)}>
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{active} — Lessons</h3>
              <button onClick={() => setActive(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">✕</button>
            </div>
            <div className="mt-4 space-y-4">
              {(LESSONS[active] || []).map((l, i) => (
                <div key={i} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{l.title}</p>
                    <Badge variant="violet">{l.concept}</Badge>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{l.content}</p>
                  <Button size="sm" variant="secondary" className="mt-2" onClick={() => markComplete(active)}>Mark complete ✓</Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
