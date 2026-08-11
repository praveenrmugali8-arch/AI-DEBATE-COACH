"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Badge, Avatar, Progress } from "@/components/ui";

export function LiveDebatesPage() {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [active, setActive] = useState<string | null>(null);
  const [speakers, setSpeakers] = useState<Record<string, number>>({});

  const myDebates = state.debates.filter((d) => d.hosterId === currentUser?.id);
  const live = myDebates.filter((d) => d.status === "live");
  const ready = myDebates.filter((d) => d.status === "scheduled");

  const startDebate = (id: string) => {
    setActive(id);
  };

  const addSpeakerTurn = (studentId: string) => {
    setSpeakers((s) => ({ ...s, [studentId]: (s[studentId] || 0) + 1 }));
  };

  const currentDebate = myDebates.find((d) => d.id === active);

  return (
    <div className="space-y-6">
      <PageHeader title="Live Debates" subtitle="Go live with an active debate and manage speakers." />

      {!active && (
        <div className="space-y-6">
          {live.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">🔴 Ready to broadcast</h2>
              <div className="space-y-3">
                {live.map((d) => (
                  <Card key={d.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{d.title}</p>
                        <p className="text-xs text-slate-400">{d.topic}</p>
                      </div>
                      <Button onClick={() => startDebate(d.id)}>Go live now</Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {ready.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Scheduled (to start)</h2>
              <div className="space-y-3">
                {ready.map((d) => (
                  <Card key={d.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{d.title}</p>
                        <p className="text-xs text-slate-400">{new Date(d.date).toLocaleDateString()} at {d.time}</p>
                      </div>
                      <Badge variant="info">Scheduled</Badge>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {live.length === 0 && ready.length === 0 && (
            <Card className="p-10 text-center text-slate-400">No debates to broadcast right now.</Card>
          )}
        </div>
      )}

      {active && currentDebate && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-700 p-5 text-white">
            <div className="flex items-center gap-2"><span className="flex h-2.5 w-2.5 rounded-full bg-white"><span className="h-2.5 w-2.5 animate-ping rounded-full bg-white opacity-75" /></span><Badge className="!bg-white/20 !text-white">BROADCASTING</Badge></div>
            <h2 className="mt-1 text-xl font-bold">{currentDebate.title}</h2>
            <p className="text-sm text-indigo-100">{currentDebate.topic} · {currentDebate.format}</p>
            <Button className="mt-3 !bg-white !text-indigo-700" size="sm" onClick={() => { setActive(null); toast("Broadcast ended", "info"); }}>End broadcast</Button>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="border-b border-slate-100 p-4 text-sm font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-100">Speaker rotation</div>
              <div className="space-y-3 p-4">
                {currentDebate.registrations.map((rid, i) => {
                  const s = state.users.find((u) => u.id === rid);
                  const turns = speakers[rid] || 0;
                  return (
                    <div key={rid} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-bold text-slate-300">{i + 1}</span>
                          <Avatar name={s?.name || "?"} color={s?.avatarColor || "bg-slate-400"} size="sm" />
                          <div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">{s?.name}</p><p className="text-xs text-slate-400">Speaker #{i + 1}</p></div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="info">{turns} turns</Badge>
                          <Button size="sm" variant="outline" onClick={() => addSpeakerTurn(rid)}>+ turn</Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {currentDebate.registrations.length === 0 && <p className="text-sm text-slate-400">No registered speakers in this debate.</p>}
              </div>
            </Card>

            <div className="space-y-4">
              <Card className="p-4">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Live metrics</p>
                <div className="mt-3 space-y-3">
                  <LiveMetric label="Participation" value={currentDebate.registrations.length} max={currentDebate.maxParticipants} />
                  <LiveMetric label="Turns taken" value={Object.values(speakers).reduce((a, b) => a + b, 0)} max={currentDebate.maxParticipants * 3} />
                </div>
              </Card>
              <Card className="p-4">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Audience</p>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">42</p>
                <p className="text-xs text-slate-400">viewers watching live</p>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LiveMetric({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs"><span className="text-slate-500">{label}</span><span className="font-semibold">{Math.min(100, Math.round(value / Math.max(1, max) * 100))}%</span></div>
      <Progress value={value / Math.max(1, max) * 100} color="bg-indigo-500" />
    </div>
  );
}
