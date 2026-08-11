"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Input, Badge, Select, HoverCard, EmptyState } from "@/components/ui";
import { Reveal, Stagger } from "@/components/Reveal";
import { LiveVideoRoom } from "@/components/live/LiveVideoRoom";
import { updateState } from "@/lib/store";
import type { DebateEvent } from "@/lib/types";

export function HosterLiveVideoPage() {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [stage, setStage] = useState<"setup" | "live">("setup");
  const [title, setTitle] = useState("");
  const [selectedDebate, setSelectedDebate] = useState("");
  const [round, setRound] = useState("1");

  const myDebates = state.debates.filter((d) => d.hosterId === currentUser?.id);
  const eligible = myDebates.filter((d) => d.status === "scheduled" || d.status === "live");

  const startBroadcast = () => {
    if (!title.trim()) {
      toast("Give your broadcast a title", "error");
      return;
    }
    setStage("live");
    if (selectedDebate) {
      updateState((prev) => ({
        ...prev,
        debates: prev.debates.map((d) => (d.id === selectedDebate ? { ...d, status: "live" } : d)),
      }));
    }
    toast("Live video debate broadcast started! 📡", "success");
  };

  const debate = myDebates.find((d) => d.id === selectedDebate);
  const participants = (debate?.registrations || [])
    .map((id) => state.users.find((u) => u.id === id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  if (stage === "live" && currentUser) {
    return (
      <div className="flex h-[calc(100vh-8rem)] flex-col">
        <LiveVideoRoom
          title={title}
          subtitle={`${debate?.topic || "Open debate"} · Round ${round} · ${debate?.format || "Parliamentary"}`}
          participants={participants}
          host={currentUser}
          onEnd={() => {
            setStage("setup");
            setTitle(""); setSelectedDebate("");
            if (debate) {
              updateState((prev) => ({
                ...prev,
                debates: prev.debates.map((d) => (d.id === debate.id ? { ...d, status: "completed" } : d)),
              }));
            }
            toast("Broadcast ended", "info");
          }}
          variant="hoster"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Live Video Debate" subtitle="Broadcast a full debate over live video with speakers, chat, and reactions." actions={
        eligible.length > 0 ? <Button onClick={startBroadcast}>📡 Go live</Button> : null
      } />

      <Stagger className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="p-6">
            <Reveal><h3 className="text-lg font-semibold text-slate-900 dark:text-white">Broadcast setup</h3></Reveal>
            <div className="mt-4 space-y-4">
              <Reveal delay={70}>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Link to scheduled debate (optional)</label>
                  <Select value={selectedDebate} onChange={(e) => setSelectedDebate(e.target.value)}>
                    <option value="">Open debate (no linked event)</option>
                    {eligible.map((d) => <option key={d.id} value={d.id}>{d.title} — {d.topic}</option>)}
                  </Select>
                </div>
              </Reveal>
              <Reveal delay={120}>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Broadcast title</label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Regional Championship Finals" />
                </div>
              </Reveal>
              <Reveal delay={170}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Round</label>
                    <Select value={round} onChange={(e) => setRound(e.target.value)}>
                      {["1", "2", "3", "4", "Finals"].map((r) => <option key={r}>{r}</option>)}
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Participants</label>
                    <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {selectedDebate ? `${participants.length} registered speakers` : "Open to all"}
                    </p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={220}><Button onClick={startBroadcast} size="lg">📡 Start live video broadcast</Button></Reveal>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Reveal delay={100}>
            <Card className="p-4">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Broadcast features</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {["HD participant video tiles", "Host controls & mute", "Raise hand queue", "Live audience chat", "Emoji reactions", "Screen share for evidence", "Record indicator + timer"].map((f, i) => (
                  <li key={i} className="flex items-center gap-2"><span className="text-emerald-500">✓</span>{f}</li>
                ))}
              </ul>
            </Card>
          </Reveal>
        </div>
      </Stagger>

      {eligible.length === 0 && (
        <Reveal delay={250}>
          <div className="max-w-xl">
            <Card className="p-6">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-200">No scheduled debates ready to broadcast.</strong> You can still go live as an open debate, or schedule a debate first under <Badge variant="info">Host Debate</Badge>.
              </p>
            </Card>
          </div>
        </Reveal>
      )}
    </div>
  );
}
