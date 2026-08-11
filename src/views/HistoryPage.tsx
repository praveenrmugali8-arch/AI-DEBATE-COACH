"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Badge, Select, Input, EmptyState, Modal, Progress } from "@/components/ui";
import { updateState } from "@/lib/store";
import type { DebateSession } from "@/lib/types";

export function HistoryPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [topicFilter, setTopicFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [kindFilter, setKindFilter] = useState("all");
  const [viewing, setViewing] = useState<DebateSession | null>(null);

  const mySessions = useMemo(
    () => state.sessions.filter((s) => s.userId === currentUser?.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [state.sessions, currentUser]
  );

  const filtered = useMemo(() => {
    return mySessions.filter((s) => {
      if (topicFilter && !s.topic.toLowerCase().includes(topicFilter.toLowerCase())) return false;
      if (dateFilter !== "all") {
        const days = parseInt(dateFilter);
        const diff = (Date.now() - new Date(s.date).getTime()) / 86400000;
        if (dateFilter === "week" && diff > 7) return false;
        if (dateFilter === "month" && diff > 30) return false;
        if (dateFilter === "90" && diff > 90) return false;
        if (dateFilter === "year" && diff > 365) return false;
      }
      if (kindFilter !== "all" && s.side !== kindFilter) return false;
      return true;
    });
  }, [mySessions, topicFilter, dateFilter, kindFilter]);

  const deleteSession = (id: string) => {
    updateState((prev) => ({ ...prev, sessions: prev.sessions.filter((s) => s.id !== id) }));
    toast("Session deleted", "info");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Debate History" subtitle="Review all your past practice sessions and AI reports." actions={<Button variant="outline" onClick={() => onNavigate("practice")}>+ New practice</Button>} />

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input label="Search topic" placeholder="Search by topic..." value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)} />
          <Select label="Date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
            <option value="all">All time</option>
            <option value="week">Last week</option>
            <option value="month">Last month</option>
            <option value="90">Last 90 days</option>
            <option value="year">Last year</option>
          </Select>
          <Select label="Side" value={kindFilter} onChange={(e) => setKindFilter(e.target.value)}>
            <option value="all">All sides</option>
            <option value="proposition">Proposition</option>
            <option value="opposition">Opposition</option>
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon="📭" title="No debates found" description="Try different filters or start a new practice session." action={<Button onClick={() => onNavigate("practice")}>Start practicing</Button>} />
      ) : (
        <div className="stagger space-y-3">
          {filtered.map((s) => (
            <Card key={s.id} className="p-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg ${s.score >= 80 ? "bg-emerald-50 dark:bg-emerald-500/10" : s.score >= 65 ? "bg-indigo-50 dark:bg-indigo-500/10" : "bg-rose-50 dark:bg-rose-500/10"}`}>
                    <span className={`text-base font-bold ${s.score >= 80 ? "text-emerald-600" : s.score >= 65 ? "text-indigo-600" : "text-rose-600"}`}>{s.score}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{s.topic}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="capitalize">{s.side}</span>·<span>{new Date(s.date).toLocaleDateString()}</span>·<span>{(s.durationUsed / 60).toFixed(1)} min</span>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Badge variant={s.difficulty === "advanced" ? "destructive" : s.difficulty === "intermediate" ? "warning" : "default"}>{s.difficulty}</Badge>
                  <Button size="sm" variant="outline" onClick={() => setViewing(s)}>View report</Button>
                  <Button size="sm" variant="ghost" onClick={() => deleteSession(s.id)}>🗑</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Debate Report" size="lg">
        {viewing && <ReportView session={viewing} />}
      </Modal>
    </div>
  );
}

function ReportView({ session }: { session: DebateSession }) {
  const rows = [
    { l: "Overall score", v: session.score },
    { l: "Confidence", v: session.confidence },
    { l: "Pace", v: session.pace },
    { l: "Eye contact", v: session.eyeContact },
    { l: "Logic", v: session.logic },
    { l: "Evidence", v: session.evidence },
    { l: "Rebuttal", v: session.rebuttal },
  ];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Badge variant="violet">{session.side}</Badge>
        <Badge>{session.difficulty}</Badge>
        <Badge variant="info">{new Date(session.date).toLocaleDateString()}</Badge>
      </div>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.l}>
            <div className="mb-1 flex justify-between text-sm"><span className="text-slate-600 dark:text-slate-300">{r.l}</span><span className="font-bold">{r.v}</span></div>
            <Progress value={r.v} color={r.v >= 80 ? "bg-emerald-500" : r.v >= 65 ? "bg-indigo-500" : "bg-rose-500"} />
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800">
        <p className="font-semibold text-slate-800 dark:text-slate-100">AI feedback</p>
        <p className="mt-1 text-slate-600 dark:text-slate-300">{session.feedback}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-100 p-3 text-sm dark:border-emerald-800/40">
          <p className="font-semibold text-emerald-700 dark:text-emerald-300">Strengths</p>
          <ul className="mt-1 space-y-1 text-emerald-600 dark:text-emerald-400">{session.strengths.map((s) => <li key={s}>• {s}</li>)}</ul>
        </div>
        <div className="rounded-xl border border-rose-100 p-3 text-sm dark:border-rose-800/40">
          <p className="font-semibold text-rose-700 dark:text-rose-300">Improve</p>
          <ul className="mt-1 space-y-1 text-rose-600 dark:text-rose-400">{session.weaknesses.map((s) => <li key={s}>• {s}</li>)}</ul>
        </div>
      </div>
      {session.fallacies.length > 0 && (
        <div className="rounded-xl bg-amber-50 p-3 text-sm dark:bg-amber-500/10">
          <p className="font-semibold text-amber-700 dark:text-amber-300">🛡️ Fallacies: {session.fallacies.map((f) => f.type).join(", ")}</p>
        </div>
      )}
    </div>
  );
}
