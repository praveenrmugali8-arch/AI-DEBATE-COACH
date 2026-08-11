"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Badge, Tabs, EmptyState } from "@/components/ui";
import { updateState } from "@/lib/store";
import type { NotificationItem } from "@/lib/types";

export function NotificationsPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [tab, setTab] = useState("all");

  const myNotifs = state.notifications.filter((n) => n.userId === currentUser?.id);

  const filtered = myNotifs.filter((n) => {
    if (tab === "all") return true;
    if (tab === "unread") return !n.read;
    return n.type === tab;
  });

  const markOne = (n: NotificationItem) => {
    if (n.read) return;
    updateState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
    }));
  };

  const clearAll = () => {
    updateState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.userId !== currentUser?.id),
    }));
    toast("All notifications cleared", "info");
  };

  const typeIcon: Record<string, string> = { info: "ℹ️", success: "✅", warning: "⚠️", alert: "🔔" };

  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" subtitle="Stay updated on your activity." actions={<Button variant="outline" onClick={clearAll}>Clear all</Button>} />

      <Tabs
        tabs={[
          { key: "all", label: "All" },
          { key: "unread", label: "Unread" },
          { key: "success", label: "Success" },
          { key: "warning", label: "Warnings" },
          { key: "alert", label: "Alerts" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {filtered.length === 0 ? (
        <EmptyState icon="🔕" title="All caught up" description="You're up to date. New notifications will appear here." />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <button
              key={n.id}
              onClick={() => markOne(n)}
              className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${n.read ? "border-slate-100 opacity-70 dark:border-slate-800" : "border-indigo-100 bg-indigo-50/40 dark:border-indigo-500/20 dark:bg-indigo-500/5"}`}
            >
              <div className="mt-0.5 text-xl">{typeIcon[n.type]}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{n.title}</p>
                  <span className="shrink-0 text-xs text-slate-400">{n.time}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{n.message}</p>
              </div>
              {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
