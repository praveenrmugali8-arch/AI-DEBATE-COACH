"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, Badge, Progress, Modal, Input, EmptyState, Button } from "@/components/ui";
import { Avatar } from "@/components/ui";
import type { User } from "@/lib/types";

export function StudentsPage() {
  const { currentUser, state } = useApp();
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<User | null>(null);

  const myClasses = state.classes.filter((c) => c.educatorId === currentUser?.id);
  const studentIds = new Set(myClasses.flatMap((c) => c.students));
  let students = state.users.filter((u) => u.role === "student" && studentIds.has(u.id));
  if (search) students = students.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase()));

  const classNames = (studentId: string) => myClasses.filter((c) => c.students.includes(studentId)).map((c) => c.name);

  const studentPerformance = (id: string) => {
    const sessions = state.sessions.filter((s) => s.userId === id);
    if (sessions.length === 0) return { avg: 0, sessions: 0 };
    return { avg: Math.round(sessions.reduce((a, s) => a + s.score, 0) / sessions.length), sessions: sessions.length };
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Students" subtitle="View student performance across your classes." />
      <div className="max-w-sm"><Input placeholder="Search students by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>

      {students.length === 0 ? (
        <EmptyState icon="🎓" title="No students yet" description="Add students to your classes to see them here." />
      ) : (
        <Card>
          <CardHeader><CardTitle>All students ({students.length})</CardTitle></CardHeader>
          <div className="stagger divide-y divide-slate-100 dark:divide-slate-800">
            {students.map((s) => {
              const perf = studentPerformance(s.id);
              return (
                <div key={s.id} className="flex items-center justify-between gap-3 p-4">
                  <button onClick={() => setViewing(s)} className="flex min-w-0 items-center gap-3 text-left">
                    <Avatar name={s.name} color={s.avatarColor} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{s.name}</p>
                      <p className="truncate text-xs text-slate-400">{s.email}</p>
                      <div className="mt-1 flex flex-wrap gap-1">{classNames(s.id).map((n) => <Badge key={n} variant="outline">{n}</Badge>)}</div>
                    </div>
                  </button>
                  <div className="flex shrink-0 items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-bold text-indigo-600">{perf.avg}</p>
                      <p className="text-[11px] text-slate-400">avg score</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setViewing(s)}>View</Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.name}>
        {viewing && <StudentDetail student={viewing} />}
      </Modal>
    </div>
  );
}

function StudentDetail({ student }: { student: User }) {
  const { state } = useApp();
  const sessions = state.sessions.filter((s) => s.userId === student.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const avg = sessions.length ? Math.round(sessions.reduce((a, s) => a + s.score, 0) / sessions.length) : 0;
  const myClasses = state.classes.filter((c) => c.educatorId === student.id || c.students.includes(student.id));
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Avatar name={student.name} color={student.avatarColor} size="lg" />
        <div>
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{student.name}</p>
          <p className="text-sm text-slate-400">{student.email}</p>
          <div className="mt-1 flex gap-1">{myClasses.slice(0, 3).map((c) => <Badge key={c.id} variant="violet">{c.name}</Badge>)}</div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800"><p className="text-xl font-bold">{avg}</p><p className="text-xs text-slate-400">Avg score</p></div>
        <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800"><p className="text-xl font-bold">{sessions.length}</p><p className="text-xs text-slate-400">Debates</p></div>
        <div className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800"><p className="text-xl font-bold">{myClasses.length}</p><p className="text-xs text-slate-400">Classes</p></div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">Recent performance</p>
        {sessions.length === 0 ? (
          <p className="text-sm text-slate-400">No debate sessions recorded.</p>
        ) : sessions.slice(0, 3).map((s) => (
          <div key={s.id} className="mb-2 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
            <div className="flex justify-between"><p className="text-sm text-slate-600 dark:text-slate-300">{s.topic}</p><Badge variant={s.score >= 80 ? "success" : s.score >= 65 ? "info" : "destructive"}>{s.score}</Badge></div>
            <Progress value={s.score} className="mt-2" color="bg-indigo-500" />
          </div>
        ))}
      </div>
    </div>
  );
}
