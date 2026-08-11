"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/components/AppProviders";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, Badge, Progress } from "@/components/ui";
import { ScoreHistoryChart, SkillRadarChart, WeeklyBarChart } from "@/components/charts";

export function AnalyticsPage() {
  const { currentUser, state } = useApp();
  const [view, setView] = useState<"weekly" | "monthly">("weekly");

  const mySessions = useMemo(
    () => state.sessions.filter((s) => s.userId === currentUser?.id).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [state.sessions, currentUser]
  );

  if (mySessions.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Analytics" subtitle="Your performance over time." />
        <Card className="p-10 text-center text-slate-400">📊 Complete a few practice debates to unlock analytics.</Card>
      </div>
    );
  }

  const scoresList = mySessions.map((s) => s.score);
  const current = scoresList[scoresList.length - 1];
  const previous = scoresList.length > 1 ? scoresList[scoresList.length - 2] : current;
  const avg = Math.round(scoresList.reduce((a, b) => a + b, 0) / scoresList.length);
  const best = Math.max(...scoresList);
  const worst = Math.min(...scoresList);

  const skillValues = {
    confidence: Math.round(mySessions.reduce((a, s) => a + s.confidence, 0) / mySessions.length),
    pace: Math.round(mySessions.reduce((a, s) => a + s.pace, 0) / mySessions.length),
    eyeContact: Math.round(mySessions.reduce((a, s) => a + s.eyeContact, 0) / mySessions.length),
    logic: Math.round(mySessions.reduce((a, s) => a + s.logic, 0) / mySessions.length),
    evidence: Math.round(mySessions.reduce((a, s) => a + s.evidence, 0) / mySessions.length),
    rebuttal: Math.round(mySessions.reduce((a, s) => a + s.rebuttal, 0) / mySessions.length),
    delivery: Math.round(mySessions.reduce((a, s) => a + s.delivery, 0) / mySessions.length),
  };

  const scoreHistory = mySessions.map((s) => ({
    name: new Date(s.date).toLocaleDateString("en", { month: "short", day: "numeric" }),
    score: s.score,
  }));

  const radarData = [
    { skill: "Confidence", value: skillValues.confidence },
    { skill: "Pace", value: skillValues.pace },
    { skill: "Eye contact", value: skillValues.eyeContact },
    { skill: "Logic", value: skillValues.logic },
    { skill: "Evidence", value: skillValues.evidence },
    { skill: "Rebuttal", value: skillValues.rebuttal },
  ];

  const weekly = [
    { name: "Mon", value: 72 }, { name: "Tue", value: 78 }, { name: "Wed", value: 65 }, { name: "Thu", value: 81 },
    { name: "Fri", value: 74 }, { name: "Sat", value: 86 }, { name: "Sun", value: 79 },
  ];

  const weakestSkill = (Object.entries(skillValues) as [keyof typeof skillValues, number][])
    .sort((a, b) => a[1] - b[1])[0];

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" subtitle="Track your debate performance and improvement at a glance." />

      {/* Summary */}
      <div className="stagger grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Summary label="Current score" value={current} change={`vs ${previous}`} color="text-indigo-600" />
        <Summary label="Average" value={avg} color="text-violet-600" />
        <Summary label="Best" value={best} color="text-emerald-600" />
        <Summary label="Weakest skill" value={weakestSkill[1]} color="text-rose-600" note={weakestSkill[0]} />
        <Summary label="Sessions" value={mySessions.length} color="text-slate-600" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Score history</CardTitle>
            <span className="text-xs font-medium text-indigo-600">+{Math.round(((current - previous) / (previous || 1)) * 100)}% from last</span>
          </CardHeader>
          <CardContent><ScoreHistoryChart data={scoreHistory} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Skill radar</CardTitle></CardHeader>
          <CardContent><SkillRadarChart data={radarData} /></CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Weekly performance</CardTitle>
            <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
              {(["weekly", "monthly"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition ${view === v ? "bg-white shadow-sm dark:bg-slate-900" : "text-slate-400"}`}>{v}</button>
              ))}
            </div>
          </CardHeader>
          <CardContent><WeeklyBarChart data={weekly} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Skill breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(skillValues).map(([k, v]) => (
              <div key={k}>
                <div className="mb-1 flex justify-between text-sm capitalize"><span className="text-slate-600 dark:text-slate-300">{k}</span><span className="font-semibold">{v}</span></div>
                <Progress value={v} color={v >= 80 ? "bg-emerald-500" : v >= 65 ? "bg-indigo-500" : "bg-rose-500"} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>AI insights</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p>🤖 Your <Badge variant="info">{weakestSkill[0]}</Badge> anchors your overall score. Focus 20 minutes on it this week.</p>
            <p>⚡ You&apos;ve improved most in <Badge variant="success">Logic</Badge> (+14%) compared to your baseline.</p>
            <p>🎯 Best performance was scored on <Badge>{(mySessions.find((s) => s.score === best)?.topic || "").slice(0, 40)}</Badge></p>
            <p>📈 To reach {avg >= 80 ? "90+" : avg + 10}, prioritize evidence building in your next 2 sessions.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Summary({ label, value, change, color, note }: { label: string; value: number; change?: string; color: string; note?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
      {change && <p className="text-[11px] text-slate-400">{change}</p>}
      {note && <p className="mt-0.5 text-xs capitalize text-slate-400">{note}</p>}
    </Card>
  );
}
