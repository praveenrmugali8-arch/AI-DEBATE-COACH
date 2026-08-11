"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Textarea, Select, Badge, Tabs, Modal, EmptyState, Progress } from "@/components/ui";
import { uid, updateState } from "@/lib/store";
import type { Assignment } from "@/lib/types";

export function AssignmentsPage() {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [tab, setTab] = useState("all");

  const myAssignments = state.assignments.filter((a) => a.educatorId === currentUser?.id);
  const myClasses = state.classes.filter((c) => c.educatorId === currentUser?.id);

  const [form, setForm] = useState({
    title: "", description: "", classId: "", topic: "", instructions: "", difficulty: "intermediate" as const, duration: "3 minutes", deadline: "", assignedTo: "all" as "all" | "select", selected: [] as string[],
  });

  const filtered = myAssignments.filter((a) => {
    if (tab === "submitted") return a.submissions.some((s) => s.status === "submitted");
    if (tab === "pending") return a.submissions.some((s) => s.status === "pending");
    if (tab === "late") return a.submissions.some((s) => s.status === "late");
    return true;
  });

  const createAssignment = () => {
    if (!form.title.trim() || !form.classId) return toast("Title and class are required", "error");
    const cls = myClasses.find((c) => c.id === form.classId);
    const assignedTo = form.assignedTo === "all" ? (cls?.students || []) : form.selected;
    const a: Assignment = {
      id: uid("asn"),
      classId: form.classId,
      educatorId: currentUser?.id || "",
      title: form.title.trim(),
      description: form.description.trim(),
      topic: form.topic.trim() || "General",
      instructions: form.instructions.trim(),
      difficulty: form.difficulty,
      duration: form.duration,
      deadline: form.deadline,
      createdAt: new Date().toISOString(),
      assignedTo,
      submissions: assignedTo.map((sid) => ({ studentId: sid, status: "pending" as const, score: null, submittedAt: null })),
    };
    updateState((prev) => ({ ...prev, assignments: [...prev.assignments, a] }));
    setCreateOpen(false);
    setForm({ title: "", description: "", classId: "", topic: "", instructions: "", difficulty: "intermediate", duration: "3 minutes", deadline: "", assignedTo: "all", selected: [] });
    toast("Assignment created!", "success");
  };

  const cls = myClasses.find((c) => c.id === form.classId);
  const classStudents = cls?.students || [];

  const updateSubmissionStatus = (asn: Assignment, studentId: string, status: "submitted" | "late", score?: number) => {
    updateState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((x) =>
        x.id === asn.id
          ? { ...x, submissions: x.submissions.map((sb) => (sb.studentId === studentId ? { ...sb, status, score: score ?? sb.score ?? Math.round(60 + Math.random() * 35), submittedAt: new Date().toISOString() } : sb)) }
          : x
      ),
    }));
    toast("Submission updated", "success");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Assignments" subtitle="Create, assign, and track debate assignments." actions={<Button onClick={() => setCreateOpen(true)} disabled={myClasses.length === 0}>{myClasses.length === 0 ? "Create a class first" : "+ Create assignment"}</Button>} />

      <Tabs
        tabs={[
          { key: "all", label: "All" },
          { key: "submitted", label: "Submitted" },
          { key: "pending", label: "Pending" },
          { key: "late", label: "Late" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {filtered.length === 0 ? (
        <EmptyState icon="📝" title="No assignments" description="Create your first assignment to track student submissions." />
      ) : (
        <div className="stagger space-y-4">
          {filtered.map((a) => {
            const cls = state.classes.find((c) => c.id === a.classId);
            const submitted = a.submissions.filter((s) => s.status === "submitted").length;
            const pending = a.submissions.filter((s) => s.status === "pending").length;
            const late = a.submissions.filter((s) => s.status === "late").length;
            return (
              <Card key={a.id} className="hover-lift p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{a.title}</h3>
                      <Badge variant={a.difficulty === "advanced" ? "destructive" : a.difficulty === "intermediate" ? "warning" : "default"}>{a.difficulty}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{cls?.name} · Topic: {a.topic}</p>
                    <p className="mt-1 text-xs text-slate-400">Due {a.deadline ? new Date(a.deadline).toLocaleDateString() : "TBD"} · {a.duration}</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="success">{submitted} submitted</Badge>
                    <Badge variant="warning">{pending} pending</Badge>
                    <Badge variant="destructive">{late} late</Badge>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
                  <p className="font-medium text-slate-700 dark:text-slate-200">Instructions</p>
                  <p className="text-slate-500 dark:text-slate-400">{a.instructions}</p>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Submissions</p>
                  <div className="space-y-2">
                    {a.submissions.length === 0 ? <p className="text-sm text-slate-400">No recipients assigned.</p> : a.submissions.map((sb) => {
                      const student = state.users.find((u) => u.id === sb.studentId);
                      return (
                        <div key={sb.studentId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-2 dark:border-slate-800">
                          <p className="text-sm text-slate-600 dark:text-slate-300">{student?.name || sb.studentId}</p>
                          <div className="flex items-center gap-2">
                            {sb.score != null && <Badge variant={sb.score >= 80 ? "success" : sb.score >= 65 ? "info" : "destructive"}>{sb.score}</Badge>}
                            <Badge variant={sb.status === "submitted" ? "success" : sb.status === "late" ? "destructive" : "default"}>{sb.status}</Badge>
                            {sb.status === "pending" && <Button size="sm" variant="secondary" onClick={() => updateSubmissionStatus(a, sb.studentId, "submitted")}>Mark submitted</Button>}
                            {sb.status === "pending" && <Button size="sm" variant="outline" onClick={() => updateSubmissionStatus(a, sb.studentId, "late", 0)}>Mark late</Button>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create assignment" size="lg">
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Argumentative Essay" />
          <Select label="Class" value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value, selected: [] })}>
            <option value="">Select a class…</option>
            {myClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Debate topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="e.g. Universal Basic Income" />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          <Textarea label="Instructions" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} rows={3} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Difficulty" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as typeof form.difficulty })}>
              <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
            </Select>
            <Input label="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
          </div>
          <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Assign to</label>
            <div className="flex gap-2">
              <Button variant={form.assignedTo === "all" ? "primary" : "outline"} size="sm" onClick={() => setForm({ ...form, assignedTo: "all" })}>Entire class ({classStudents.length})</Button>
              <Button variant={form.assignedTo === "select" ? "primary" : "outline"} size="sm" onClick={() => setForm({ ...form, assignedTo: "select" })}>Selected students</Button>
            </div>
            {form.assignedTo === "select" && classStudents.length > 0 && (
              <div className="mt-2 space-y-1">
                {classStudents.map((sid) => {
                  const s = state.users.find((u) => u.id === sid);
                  return (
                    <label key={sid} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <input type="checkbox" checked={form.selected.includes(sid)} onChange={(e) => setForm({ ...form, selected: e.target.checked ? [...form.selected, sid] : form.selected.filter((x) => x !== sid) })} className="rounded border-slate-300 text-indigo-600" />
                      {s?.name}
                    </label>
                  );
                })}
              </div>
            )}
            {classStudents.length === 0 && <p className="mt-2 text-xs text-slate-400">No students in this class yet.</p>}
          </div>
          <Button full onClick={createAssignment}>Create assignment</Button>
        </div>
      </Modal>
    </div>
  );
}
