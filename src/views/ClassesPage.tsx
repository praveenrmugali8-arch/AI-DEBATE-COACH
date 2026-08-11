"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Textarea, Badge, Tabs, EmptyState, Modal, Progress } from "@/components/ui";
import { Avatar } from "@/components/ui";
import { uid, updateState } from "@/lib/store";
import type { ClassModel } from "@/lib/types";

export function ClassesPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { currentUser, state } = useApp();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<ClassModel | null>(null);
  const [tab, setTab] = useState("overview");
  const [announceTitle, setAnnounceTitle] = useState("");
  const [announceBody, setAnnounceBody] = useState("");
  const [joinEmail, setJoinEmail] = useState("");

  const myClasses = state.classes.filter((c) => c.educatorId === currentUser?.id);

  const [form, setForm] = useState({ name: "", description: "", subject: "", semester: "" });

  const createClass = () => {
    if (!form.name.trim()) return toast("Class name is required", "error");
    const code = ("CLS-" + Math.floor(1000 + Math.random() * 9000));
    const cls: ClassModel = {
      id: uid("cls"),
      educatorId: currentUser?.id || "",
      name: form.name.trim(),
      description: form.description.trim(),
      subject: form.subject.trim() || "General",
      semester: form.semester.trim() || "Spring 2026",
      joinCode: code,
      createdAt: new Date().toISOString(),
      students: [],
      announcements: [],
    };
    updateState((prev) => ({ ...prev, classes: [...prev.classes, cls] }));
    setCreateOpen(false);
    setForm({ name: "", description: "", subject: "", semester: "" });
    toast("Class created! Join code: " + code, "success");
  };

  const addAnnouncement = (cls: ClassModel) => {
    if (!announceTitle.trim()) return;
    updateState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) =>
        c.id === cls.id
          ? { ...c, announcements: [...c.announcements, { id: uid("ann"), title: announceTitle.trim(), content: announceBody.trim(), date: new Date().toISOString() }] }
          : c
      ),
    }));
    setAnnounceTitle(""); setAnnounceBody("");
    toast("Announcement published", "success");
  };

  const addStudent = (cls: ClassModel) => {
    if (!joinEmail.trim()) return;
    const student = state.users.find((u) => u.email.toLowerCase() === joinEmail.trim().toLowerCase() && u.role === "student");
    if (!student) return toast("No student found with that email", "error");
    if (cls.students.includes(student.id)) return toast("Student already in class", "warning");
    updateState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === cls.id ? { ...c, students: [...c.students, student.id] } : c)),
    }));
    setJoinEmail("");
    toast(`${student.name} added to ${cls.name}`, "success");
  };

  const removeStudent = (cls: ClassModel, studentId: string) => {
    updateState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === cls.id ? { ...c, students: c.students.filter((s) => s !== studentId) } : c)),
    }));
    toast("Student removed", "info");
  };

  const classAssignments = (clsId: string) => state.assignments.filter((a) => a.classId === clsId);

  return (
    <div className="space-y-6">
      <PageHeader title="Classes" subtitle="Create and manage your debate classes." actions={<Button onClick={() => setCreateOpen(true)}>+ Create class</Button>} />

      {myClasses.length === 0 ? (
        <EmptyState icon="🏫" title="No classes yet" description="Create your first class to start managing students and assignments." action={<Button onClick={() => setCreateOpen(true)}>Create class</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myClasses.map((c) => {
            const submissions = classAssignments(c.id).reduce((a, x) => a + x.submissions.length, 0);
            return (
              <Card key={c.id} className="hover-lift p-5">
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">🏫</div>
                  <Badge variant="violet">{c.semester}</Badge>
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">{c.name}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.subject}</p>
                <p className="mt-2 text-xs text-slate-400">Join code: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono dark:bg-slate-800">{c.joinCode}</code></p>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                  <span>👥 {c.students.length} students</span>·<span>📝 {classAssignments(c.id).length} assignments</span>·<span>{submissions} submissions</span>
                </div>
                <Button variant="outline" full className="mt-4" onClick={() => setSelected(c)}>Open class</Button>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create class">
        <div className="space-y-4">
          <Input label="Class name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Debate Fundamentals" />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is this class about?" rows={3} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Civics" />
            <Input label="Semester" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} placeholder="Spring 2026" />
          </div>
          <Button full onClick={createClass}>Create class</Button>
        </div>
      </Modal>

      {/* Class detail */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="violet">{selected.subject}</Badge>
              <Badge>{selected.semester}</Badge>
              <Badge variant="info">Join code: {selected.joinCode}</Badge>
            </div>
            <Tabs
              tabs={[
                { key: "overview", label: "Overview" },
                { key: "students", label: `Students (${selected.students.length})` },
                { key: "assignments", label: "Assignments" },
                { key: "announcements", label: "Announcements" },
              ]}
              active={tab}
              onChange={setTab}
            />

            {tab === "overview" && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800"><p className="text-2xl font-bold">{selected.students.length}</p><p className="text-xs text-slate-400">Students</p></div>
                <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800"><p className="text-2xl font-bold">{classAssignments(selected.id).length}</p><p className="text-xs text-slate-400">Assignments</p></div>
                <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800"><p className="text-2xl font-bold">{selected.announcements.length}</p><p className="text-xs text-slate-400">Announcements</p></div>
              </div>
            )}

            {tab === "students" && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input placeholder="Student email to add…" value={joinEmail} onChange={(e) => setJoinEmail(e.target.value)} />
                  <Button onClick={() => addStudent(selected)}>Add</Button>
                </div>
                {selected.students.length === 0 ? (
                  <p className="text-sm text-slate-400">No students yet. Add students by email.</p>
                ) : selected.students.map((id) => {
                  const s = state.users.find((u) => u.id === id);
                  if (!s) return null;
                  return (
                    <div key={id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} color={s.avatarColor} size="sm" />
                        <div>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{s.name}</p>
                          <p className="text-xs text-slate-400">{s.email}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => removeStudent(selected, id)}>Remove</Button>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "assignments" && (
              <div className="space-y-2">
                {classAssignments(selected.id).length === 0 ? (
                  <p className="text-sm text-slate-400">No assignments yet.</p>
                ) : classAssignments(selected.id).map((a) => (
                  <div key={a.id} className="rounded-xl border border-slate-100 p-3 text-sm dark:border-slate-800">
                    <div className="flex justify-between"><p className="font-medium">{a.title}</p><Badge variant={a.difficulty === "advanced" ? "destructive" : a.difficulty === "intermediate" ? "warning" : "default"}>{a.difficulty}</Badge></div>
                    <p className="mt-1 text-xs text-slate-400">Topic: {a.topic}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === "announcements" && (
              <div className="space-y-3">
                <div className="rounded-xl border border-dashed border-slate-200 p-3 dark:border-slate-700">
                  <Input placeholder="Announcement title" value={announceTitle} onChange={(e) => setAnnounceTitle(e.target.value)} className="mb-2" />
                  <Textarea placeholder="Message" value={announceBody} onChange={(e) => setAnnounceBody(e.target.value)} rows={2} className="mb-2" />
                  <Button size="sm" onClick={() => addAnnouncement(selected)}>Publish</Button>
                </div>
                {selected.announcements.length === 0 ? <p className="text-sm text-slate-400">No announcements.</p> : selected.announcements.map((a) => (
                  <div key={a.id} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                    <div className="flex justify-between"><p className="text-sm font-medium">{a.title}</p><span className="text-xs text-slate-400">{new Date(a.date).toLocaleDateString()}</span></div>
                    <p className="mt-1 text-sm text-slate-500">{a.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
