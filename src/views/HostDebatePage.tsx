"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Input, Textarea, Select, Modal, Badge } from "@/components/ui";
import { uid, updateState } from "@/lib/store";
import type { DebateEvent } from "@/lib/types";

const TYPES = [
  { k: "lunch", l: "🥪 Lunching" },
  { k: "fornightly", l: "🔁 Fornightly" },
  { k: "overnight", l: "🌙 Overnight" },
  { k: "virtual", l: "💻 Virtual" },
  { k: "registered", l: "🎟️ Registered" },
];

export function HostDebatePage() {
  const { currentUser, addNotification } = useApp();
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: "", topic: "", type: "virtual" as DebateEvent["type"], date: "", time: "", format: "Parliamentary", maxParticipants: 16, description: "",
  });
  const [confirmOpen, setConfirmOpen] = useState(false);

  const host = () => {
    if (!form.title.trim() || !form.topic.trim() || !form.time) return toast("Title, topic, and time are required", "error");
    const ev: DebateEvent = {
      id: uid("dbt"),
      hosterId: currentUser?.id || "",
      title: form.title.trim(),
      topic: form.topic.trim(),
      type: form.type,
      date: form.date,
      time: form.time,
      format: form.format,
      status: "scheduled",
      maxParticipants: form.maxParticipants,
      description: form.description.trim(),
      registrations: [],
    };
    updateState((prev) => ({ ...prev, debates: [...prev.debates, ev] }));
    addNotification({ title: "Debate scheduled", message: `${form.title} is now open for registration.`, type: "success" });
    setConfirmOpen(true);
    setForm({ title: "", topic: "", type: "virtual", date: "", time: "", format: "Parliamentary", maxParticipants: 16, description: "" });
    toast("Debate scheduled!", "success");
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <PageHeader title="Host a Debate" subtitle="Create and schedule a new debate event." />

      <Card className="max-w-3xl">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Debate details</h3>
          <div className="mt-4 space-y-4">
            <Input label="Event title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Regional Championship" />
            <Input label="Debate topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="The resolution / question" />
            <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Details for participants…" />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Type</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {TYPES.map((t) => (
                  <button key={t.k} onClick={() => setForm({ ...form, type: t.k as DebateEvent["type"] })} className={`rounded-xl border p-3 text-center text-sm font-medium transition-colors ${form.type === t.k ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10" : "border-slate-200 dark:border-slate-700"}`}>{t.l}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Input label="Date" type="date" min={today} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <Input label="Time" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
              <Select label="Format" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })}>
                <option>Parliamentary</option><option>Lincoln-Douglas</option><option>Open Forum</option><option>Policy</option>
              </Select>
              <Input label="Max participants" type="number" min={2} value={form.maxParticipants} onChange={(e) => setForm({ ...form, maxParticipants: Number(e.target.value) })} />
            </div>

            <Button onClick={host} size="lg">🚀 Schedule debate</Button>
          </div>
        </div>
      </Card>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Debate scheduled!">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-3xl dark:bg-emerald-500/10">🎉</div>
          <p className="text-slate-600 dark:text-slate-300">Your debate is now open for registration. Students across the platform can apply to participate. Good luck hosting!</p>
          <Button full className="mt-4" onClick={() => setConfirmOpen(false)}>Done</Button>
        </div>
      </Modal>
    </div>
  );
}
