"use client";

import { useMemo } from "react";
import { useApp } from "@/components/AppProviders";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, Progress, Badge } from "@/components/ui";
import { WeeklyBarChart, ScoreLineChart } from "@/components/charts";

export function EducatorAnalyticsPage() {
  const { currentUser, state } = useApp();

  const myClasses = state.classes.filter((c) => c.educatorId === currentUser?.id);
  const studentIds = new Set(myClasses.flatMap((c) => c.students));
  const students = state.users.filter((u) => studentIds.has(u.id));
  const allSessions = state.sessions.filter((s) => studentIds.has(s.userId));
  const myAssignments = state.assignments.filter((a) => a.educatorId === currentUser?.id);

  const avgScore = allSessions.length ? Math.round(allSessions.reduce((a, s) => a + s.score, 0) / allSessions.length) : 0;
  const submissions = myAssignments.reduce((a, x) => a + x.submissions.length, 0);
  const submitted = myAssignments.reduce((a, x) => a + x.submissions.filter((s) => s.status === "submitted").length, 0);

  // Per-student average
  const studentPerf = students.map((s) => {
    const ss = allSessions.filter((x) => x.userId === s.id);
    return { id: s.id, name: s.name.split(" ")[0], avg: ss.length ? Math.round(ss.reduce((a, x) => a + x.score, 0) / ss.length) : 0 };
  }).sort((a, b) => b.avg - a.avg);

  const weekly = studentPerf.slice(0, 6).map((p) => ({ name: p.name, value: p.avg || 0 }));
  const trend = allSessions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((s, i, arr) => ({
    name: new Date(s.date).toLocaleDateString("en", { month: "short", day: "numeric" }),
    current: s.score,
    previous: i > 0 ? arr[i - 1].score : s.score,
  }));

  const skillAvg = {
    confidence: avgOf(allSessions, "confidence"),
    pace: avgOf(allSessions, "pace"),
    eyeContact: avgOf(allSessions, "eyeContact"),
    logic: avgOf(allSessions, "logic"),
    evidence: avgOf(allSessions, "evidence"),
  };

  function avgOf(list: typeof allSessions, key: string) {
    if (!list.length) return 0;
    return Math.round(list.reduce((a, s) => a + (s as any)[key], 0) / list.length);
  }

  const attendance = Math.round(submitted / Math.max(1, submissions) * 100);

  return (
    <div className="space-y-6">
      <PageHeader title="Class Analytics" subtitle="Aggregate performance across all your students." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Avg class score" value={`${avgScore}%`} />
        <Stat label="Total students" value={String(students.length)} />
        <Stat label="Submission rate" value={`${attendance}%`} />
        <Stat label="Assignments tracked" value={String(myAssignments.length)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Top students by average score</CardTitle></CardHeader>
          <CardContent><WeeklyBarChart data={weekly} color="#8b5cf6" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Score trend</CardTitle></CardHeader>
          <CardContent>
            {trend.length ? <ScoreLineChart data={trend} /> : <p className="text-sm text-slate-400">No data yet.</p>}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Skill averages</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(skillAvg).map(([k, v]) => (
              <div key={k}>
                <div className="mb-1 flex justify-between text-sm capitalize"><span className="text-slate-600 dark:text-slate-300">{k}</span><span className="font-semibold">{v}</span></div>
                <Progress value={v} color="bg-violet-500" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Student leaderboard</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {studentPerf.length === 0 ? <p className="text-sm text-slate-400">No students yet.</p> : studentPerf.map((s, i) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? "bg-amber-100 text-amber-700" : i === 1 ? "bg-slate-200 text-slate-700" : i === 2 ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-500"}`}>{i + 1}</span>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{s.name}</p>
                </div>
                <Badge variant={s.avg >= 80 ? "success" : s.avg >= 65 ? "info" : s.avg > 0 ? "destructive" : "default"}>{s.avg}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <Card className="p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</p></Card>;
}
