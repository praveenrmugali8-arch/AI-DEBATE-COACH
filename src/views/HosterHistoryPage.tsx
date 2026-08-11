"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/components/AppProviders";
import { PageHeader } from "@/components/PageHeader";
import { Card, Badge, Button, Select, EmptyState, Progress } from "@/components/ui";
import type { DebateEvent } from "@/lib/types";

export function HosterHistoryPage() {
  const { currentUser, state } = useApp();
  const [filter, setFilter] = useState("all");

  const myDebates = useMemo(
    () => state.debates.filter((d) => d.hosterId === currentUser?.id),
    [state.debates, currentUser]
  );

  const filtered = myDebates.filter((d) => filter === "all" || d.status === filter);

  const registeredPeople = (d: DebateEvent) => d.registrations.map((id) => state.users.find((u) => u.id === id)).filter(Boolean);

  return (
    <div className="space-y-6">
      <PageHeader title="Debate History" subtitle="Review completed and past debate events." />
      <div className="max-w-xs">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} label="Filter">
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="scheduled">Scheduled</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="🏆" title="No debates found" description="Hosted debates with history will appear here." />
      ) : (
        <div className="stagger space-y-4">
          {filtered.map((d) => {
            const people = registeredPeople(d);
            return (
              <Card key={d.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{d.title}</h3>
                      <StatusBadge status={d.status} />
                      <Badge variant="violet">{d.format}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{d.topic}</p>
                    <p className="mt-1 text-xs text-slate-400">Held {d.date ? new Date(d.date).toLocaleDateString() : "TBD"} at {d.time}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <Progress value={d.registrations.length / Math.max(1, d.maxParticipants) * 100} className="w-40" color="bg-indigo-500" />
                      <span className="text-xs text-slate-400">{d.registrations.length}/{d.maxParticipants} participants</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex -space-x-2">
                      {people.slice(0, 5).map((p) => (
                        <div key={p!.id} className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white dark:border-slate-900 ${p!.avatarColor}`}>{p!.name.split(" ").map((x) => x[0]).slice(0, 1).join("")}</div>
                      ))}
                      {people.length > 5 && <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-[10px] font-bold text-slate-500">+{people.length - 5}</div>}
                    </div>
                    <span className="text-xs text-slate-400">{people.length} participants</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "success" | "info" | "warning" | "destructive"> = {
    completed: "success", scheduled: "info", cancelled: "warning", live: "destructive",
  };
  return <Badge variant={map[status] || "default"}>{status}</Badge>;
}
