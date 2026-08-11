"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, Button, Badge, Tabs, Avatar, EmptyState } from "@/components/ui";
import { updateState } from "@/lib/store";

export function RegistrationsPage() {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [tab, setTab] = useState<string>("pending");

  const myDebates = state.debates.filter((d) => d.hosterId === currentUser?.id);
  const allRegistrations = myDebates.flatMap((d) =>
    d.registrations.map((rid) => ({ debate: d, studentId: rid }))
  );

  const [accepted, setAccepted] = useState<string[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);

  const filtered = allRegistrations.filter((r) => {
    if (tab === "pending") return !accepted.includes(r.studentId + r.debate.id) && !rejected.includes(r.studentId + r.debate.id);
    if (tab === "accepted") return accepted.includes(r.studentId + r.debate.id);
    if (tab === "rejected") return rejected.includes(r.studentId + r.debate.id);
    if (tab === "all") return true;
    return true;
  });

  const decide = (key: string, action: "accepted" | "rejected") => {
    if (action === "accepted") {
      setAccepted((a) => [...a, key]);
      setRejected((r) => r.filter((x) => x !== key));
      toast("Registration approved", "success");
    } else {
      setRejected((r) => [...r, key]);
      setAccepted((a) => a.filter((x) => x !== key));
      toast("Registration rejected", "info");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Registrations" subtitle="Review and approve student registration requests." />

      <Tabs
        tabs={[
          { key: "all", label: "All" },
          { key: "pending", label: "Pending" },
          { key: "accepted", label: "Accepted" },
          { key: "rejected", label: "Rejected" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {filtered.length === 0 ? (
        <EmptyState icon="✍️" title="No registrations here" description="Registrations will appear once students apply to your debates." />
      ) : (
        <div className="stagger space-y-3">
          {filtered.map((r) => {
            const s = state.users.find((u) => u.id === r.studentId);
            const key = r.studentId + r.debate.id;
            const status = accepted.includes(key) ? "accepted" : rejected.includes(key) ? "rejected" : "pending";
            return (
              <Card key={key} className="hover-lift p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={s?.name || "?"} color={s?.avatarColor || "bg-slate-400"} />
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{s?.name}</p>
                      <p className="text-xs text-slate-400">{s?.email}</p>
                      <p className="mt-0.5 text-xs text-slate-500">Applied to: <span className="font-medium text-indigo-600">{r.debate.title}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={status === "accepted" ? "success" : status === "rejected" ? "destructive" : "warning"}>{status}</Badge>
                    {status === "pending" && (
                      <>
                        <Button size="sm" variant="success" onClick={() => decide(key, "accepted")}>Approve</Button>
                        <Button size="sm" variant="outline" onClick={() => decide(key, "rejected")}>Reject</Button>
                      </>
                    )}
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
