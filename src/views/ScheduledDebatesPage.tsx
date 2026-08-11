"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Badge, Progress, Modal, Avatar } from "@/components/ui";
import { updateState } from "@/lib/store";
import type { DebateEvent } from "@/lib/types";

export function ScheduledDebatesPage() {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [viewing, setViewing] = useState<DebateEvent | null>(null);

  const myDebates = state.debates.filter((d) => d.hosterId === currentUser?.id);

  const statusColor: Record<string, "info" | "success" | "warning" | "destructive"> = {
    scheduled: "info", completed: "success", cancelled: "warning", live: "destructive",
  };

  const updateStatus = (d: DebateEvent, status: DebateEvent["status"]) => {
    updateState((prev) => ({ ...prev, debates: prev.debates.map((x) => (x.id === d.id ? { ...x, status } : x)) }));
    toast(`Marked as ${status}`, "success");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Scheduled Debates" subtitle="All debates you've created, upcoming and past." />

      {myDebates.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-400">No debates hosted. Create one under &quot;Host Debate&quot;.</Card>
      ) : (
        <div className="stagger space-y-4">
          {myDebates.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((d) => (
            <Card key={d.id} className="hover-lift p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">{d.title}</h3>
                    <Badge variant={statusColor[d.status]}>{d.status}</Badge>
                    <Badge variant="violet">{d.type}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{d.topic}</p>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-400">
                    <span>📅 {d.date ? new Date(d.date).toLocaleDateString() : "TBD"} at {d.time}</span>
                    <span>🎙️ {d.format}</span>
                    <span>👥 {d.registrations.length}/{d.maxParticipants}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setViewing(d)}>Details</Button>
                  {d.status === "scheduled" && <Button size="sm" variant="success" onClick={() => updateStatus(d, "live")}>Start live</Button>}
                  {d.status === "live" && <Button size="sm" onClick={() => updateStatus(d, "completed")}>Complete</Button>}
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Progress value={d.registrations.length / Math.max(1, d.maxParticipants) * 100} className="flex-1" color="bg-indigo-500" />
                <span className="text-xs text-slate-400">{Math.round(d.registrations.length / Math.max(1, d.maxParticipants) * 100)}% filled</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.title} size="lg">
        {viewing && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{viewing.topic}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{viewing.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="violet">{viewing.type}</Badge>
                <Badge>{viewing.format}</Badge>
                <Badge variant="info">{viewing.registrations.length}/{viewing.maxParticipants} registered</Badge>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Registered participants</p>
              {viewing.registrations.length === 0 ? (
                <p className="text-sm text-slate-400">No registrations yet.</p>
              ) : viewing.registrations.map((id) => {
                const s = state.users.find((u) => u.id === id);
                return (
                  <div key={id} className="flex items-center gap-3 rounded-lg border border-slate-100 p-2 dark:border-slate-800">
                    <Avatar name={s?.name || "?"} color={s?.avatarColor || "bg-slate-400"} size="sm" />
                    <p className="text-sm text-slate-700 dark:text-slate-200">{s?.name} <span className="text-xs text-slate-400">{s?.email}</span></p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
