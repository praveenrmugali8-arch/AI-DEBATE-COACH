"use client";

import { useMemo } from "react";
import { useApp } from "@/components/AppProviders";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle, Badge, Progress, Button } from "@/components/ui";
import { Avatar } from "@/components/ui";

const per = (v: number, color = "bg-indigo-500") => ({ value: v, color });

export function DashboardPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { currentUser, state } = useApp();
  const uidUser = currentUser?.id || "";

  const mySessions = useMemo(() => state.sessions.filter((s) => s.userId === uidUser), [state.sessions, uidUser]);

  const compute = () => {
    if (mySessions.length === 0) {
      return { streak: 0, count: 0, avg: 0, improvement: 0, recent: null as null | typeof mySessions[0], confidence: 0, pace: 0, eyeContact: 0, logic: 0 };
    }
    const avg = mySessions.reduce((a, s) => a + s.score, 0) / mySessions.length;
    const prevAvg = mySessions.slice(0, -1).length ? mySessions.slice(0, -1).reduce((a, s) => a + s.score, 0) / mySessions.slice(0, -1).length : avg;
    const improvement = ((avg - prevAvg) / (prevAvg || 1)) * 100;
    const recent = mySessions[mySessions.length - 1];
    return {
      streak: 4,
      count: mySessions.length,
      avg: Math.round(avg),
      improvement: Math.round(improvement * 10) / 10,
      recent,
      confidence: recent?.confidence || 0,
      pace: recent?.pace || 0,
      eyeContact: recent?.eyeContact || 0,
      logic: recent?.logic || 0,
    };
  };

  const stats = compute();

  const tracks = state.tracks;

  if (currentUser?.role !== "student") {
    return <EducatorOrHoster onNavigate={onNavigate} role={currentUser?.role || "educator"} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${currentUser.name.split(" ")[0]}`}
        subtitle="Here's your coaching summary for today."
        actions={
          <Button onClick={() => onNavigate("practice")} className="sm:ml-auto">⚡ Start Practice</Button>
        }
      />

      {/* Stats row */}
      <div className="stagger grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Metric label="Learning streak" value={`${stats.streak} days`} icon="🔥" />
        <Metric label="Debates completed" value={String(stats.count)} icon="🏆" />
        <Metric label="Average score" value={String(stats.avg)} icon="📈" suffix="/100" />
        <Metric label="Improvement" value={`${stats.improvement}%`} icon="🚀" />
      </div>

      {/* Performance cards */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Performance</h2>
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PerfCard label="Confidence" value={stats.confidence} note="Strong opening energy" color="bg-indigo-500" />
          <PerfCard label="Pace" value={stats.pace} note="Slow down during rebuttals" color="bg-violet-500" />
          <PerfCard label="Eye Contact" value={stats.eyeContact} note="Improve audience scanning" color="bg-sky-500" />
          <PerfCard label="Logic" value={stats.logic} note="Clear evidence chain" color="bg-emerald-500" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent activity</CardTitle>
            <button onClick={() => onNavigate("history")} className="text-xs font-medium text-indigo-600 hover:underline">View all</button>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.recent ? (
              <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-lg dark:bg-indigo-500/10">⚡</div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{stats.recent.topic}</p>
                      <p className="text-xs text-slate-400 capitalize">{stats.recent.side} · {new Date(stats.recent.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge variant="success">{stats.recent.score} pts</Badge>
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{stats.recent.feedback}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {stats.recent.strengths.map((s) => <Badge key={s} variant="info">✓ {s}</Badge>)}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">No debates yet. Start your first practice session!</p>
            )}

            {tracks.map((t) => (
              <div key={t.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <div className="text-2xl">{t.icon}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.title}</p>
                  <Progress value={t.progress} className="mt-1.5" color="bg-indigo-500" />
                </div>
                <span className="text-xs font-semibold text-slate-500">{t.progress}%</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* AI recommendations + learning */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">🤖 AI Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3">
                {[
                  "Add one source-backed statistic before your main claim.",
                  "Pause for two seconds after every key argument.",
                  "Use a signpost phrase before rebuttals.",
                ].map((r, i) => (
                  <li key={i} className="flex gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">{i + 1}</span>
                    {r}
                  </li>
                ))}
              </ol>
              <Button variant="outline" full onClick={() => onNavigate("practice")} className="mt-4">Practice with AI</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Learning tracks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {tracks.slice(0, 2).map((t) => (
                <button key={t.id} onClick={() => onNavigate("learning")} className="w-full rounded-xl border border-slate-100 p-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.icon} {t.title}</p>
                    <span className="text-xs text-slate-400">{t.lessonsCompleted}/{t.totalLessons}</span>
                  </div>
                  <Progress value={t.progress} className="mt-2" color="bg-violet-500" />
                  <p className="mt-1 text-xs font-medium text-indigo-600">Continue →</p>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, icon, suffix }: { label: string; value: string; icon: string; suffix?: string }) {
  return (
    <Card className="hover-lift p-4">
      <div className="flex items-center gap-2 text-slate-400 text-sm"><span className="text-lg">{icon}</span>{label}</div>
      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}<span className="text-sm font-normal text-slate-400">{suffix || ""}</span></p>
    </Card>
  );
}

function PerfCard({ label, value, note, color }: { label: string; value: number; note: string; color: string }) {
  return (
    <Card className="hover-lift p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</p>
        <span className={`text-lg font-bold ${color === "bg-emerald-500" ? "text-emerald-500" : color === "bg-sky-500" ? "text-sky-500" : color === "bg-violet-500" ? "text-violet-500" : "text-indigo-500"}`}>{value}</span>
      </div>
      <Progress value={value} className="mt-2" color={color} />
      <p className="mt-2 text-xs text-slate-400">{note}</p>
    </Card>
  );
}

function EducatorOrHoster({ onNavigate, role }: { onNavigate: (p: string) => void; role: string }) {
  const { currentUser, state } = useApp();
  const isEducator = role === "educator";

  if (isEducator) {
    const classes = state.classes.filter((c) => c.educatorId === currentUser?.id);
    const students = new Set(classes.flatMap((c) => c.students)).size;
    const assignments = state.assignments.filter((a) => a.educatorId === currentUser?.id);
    return (
      <div className="space-y-6">
        <PageHeader title="Educator Dashboard" subtitle="Manage your classes, students, and assignments." actions={<>
          <Button variant="outline" onClick={() => onNavigate("classes")}>Create Class</Button>
          <Button onClick={() => onNavigate("live-class")}>Start Live Class</Button>
        </>} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Metric label="Total students" value={String(students)} icon="🎓" />
          <Metric label="Active classes" value={String(classes.length)} icon="🏫" />
          <Metric label="Assignments" value={String(assignments.length)} icon="📝" />
          <Metric label="Avg class score" value="79" icon="📈" suffix="%" />
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Class performance</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {classes.map((c) => {
                const a = assignments.filter((x) => x.classId === c.id);
                const submitted = a.reduce((sum, x) => sum + x.submissions.length, 0);
                const scored = a.flatMap((x) => x.submissions).filter((s) => s.score != null);
                const avg = scored.length ? Math.round(scored.reduce((sum, s) => sum + (s.score || 0), 0) / scored.length) : 0;
                return (
                  <button key={c.id} onClick={() => onNavigate("classes")} className="w-full rounded-xl border border-slate-100 p-4 text-left hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{c.name}</p>
                        <p className="text-xs text-slate-400">{c.subject} · {c.semester} · Join code {c.joinCode}</p>
                      </div>
                      <Badge variant="info">{c.students.length} students</Badge>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <div className="rounded-lg bg-slate-50 p-2 text-center dark:bg-slate-800"><p className="text-lg font-bold text-slate-800 dark:text-white">{avg}%</p><p className="text-[11px] text-slate-400">Avg score</p></div>
                      <div className="rounded-lg bg-slate-50 p-2 text-center dark:bg-slate-800"><p className="text-lg font-bold text-slate-800 dark:text-white">{submitted}</p><p className="text-[11px] text-slate-400">Submissions</p></div>
                      <div className="rounded-lg bg-slate-50 p-2 text-center dark:bg-slate-800"><p className="text-lg font-bold text-slate-800 dark:text-white">{c.announcements.length}</p><p className="text-[11px] text-slate-400">Announcements</p></div>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Quick actions</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {[
                { l: "Create Class", p: "classes", i: "🏫" },
                { l: "Start Live Video Class", p: "live-class", i: "🔴" },
                { l: "Create Assignment", p: "assignments", i: "📝" },
                { l: "View Students", p: "students", i: "🎓" },
              ].map((q) => (
                <button key={q.p} onClick={() => onNavigate(q.p)} className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800/60">
                  <span className="text-lg">{q.i}</span>{q.l}
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Hoster
  const debates = state.debates.filter((d) => d.hosterId === currentUser?.id);
  return (
    <div className="space-y-6">
      <PageHeader title="Hoster Dashboard" subtitle="Manage and host live debates." actions={
        <>
          <Button variant="success" onClick={() => onNavigate("live-video")} className="animate-glow">📡 Go Live Video</Button>
          <Button onClick={() => onNavigate("host-debate")}>+ Host New Debate</Button>
        </>
      } />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Metric label="Total debates" value={String(debates.length)} icon="🏆" />
        <Metric label="Scheduled" value={String(debates.filter((d) => d.status === "scheduled").length)} icon="📅" />
        <Metric label="Total registrations" value={String(debates.reduce((a, d) => a + d.registrations.length, 0))} icon="✍️" />
        <Metric label="Completed" value={String(debates.filter((d) => d.status === "completed").length)} icon="✅" />
      </div>

      {/* Live video CTA */}
      <button onClick={() => onNavigate("live-video")} className="stagger flex w-full flex-col items-start gap-3 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-5 text-left transition-transform duration-150 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between dark:border-indigo-500/20 dark:from-indigo-500/5 dark:via-slate-900 dark:to-violet-500/5">
        <div className="flex items-center gap-4">
          <div className="animate-glow flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl">📡</div>
          <div>
            <p className="text-base font-semibold text-slate-900 dark:text-white">Broadcast a Live Video Debate</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Host or join with video tiles, chat, reactions, raise-hand queue, and screen share.</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
          <span className="h-2 w-2 animate-record rounded-full bg-white" /> Go live
        </span>
      </button>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Debate management</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {debates.map((d) => (
              <button key={d.id} onClick={() => onNavigate("scheduled")} className="w-full rounded-xl border border-slate-100 p-4 text-left hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{d.title}</p>
                    <p className="text-xs text-slate-400">{d.topic} · {d.format}</p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span>📅 {new Date(d.date).toLocaleDateString()} {d.time}</span>
                  <span>👥 {d.registrations.length}/{d.maxParticipants}</span>
                </div>
              </button>
            ))}
            {debates.length === 0 && <p className="text-sm text-slate-400">No debates hosted yet.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Upcoming</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {debates.filter((d) => d.status === "scheduled").slice(0, 3).map((d) => (
              <div key={d.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{d.title}</p>
                <p className="text-xs text-slate-400">{new Date(d.date).toLocaleDateString()} at {d.time}</p>
                <Progress value={d.registrations.length / Math.max(1, d.maxParticipants) * 100} className="mt-2" />
                <p className="mt-1 text-[11px] text-slate-400">{d.registrations.length}/{d.maxParticipants} registered</p>
              </div>
            ))}
            {debates.filter((d) => d.status === "scheduled").length === 0 && <p className="text-sm text-slate-400">Nothing scheduled.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "default" | "success" | "warning" | "destructive" | "info"> = {
    scheduled: "info", live: "destructive", completed: "success", cancelled: "warning",
  };
  return <Badge variant={map[status] || "default"}>{status}</Badge>;
}

export function AvatarRow({ name }: { name: string }) {
  return <Avatar name={name} size="sm" />;
}
