"use client";

import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Badge, Tabs } from "@/components/ui";

export function HelpPage() {
  const [tab, setTab] = useState("faq");
  const [q, setQ] = useState("");
  const [sent, setSent] = useState(false);

  const faqs = [
    { q: "How do I start a practice debate?", a: "Go to Practice, choose a topic (or generate one), select your side, difficulty, and duration, then click Start Practice to enter the AI debate room." },
    { q: "How does AI feedback work?", a: "After your session, the AI analyzes 8 skills from argument strength to filler words, detects logical fallacies, and provides personalized recommendations." },
    { q: "Can educators create assignments?", a: "Yes. In the Educator Assignments page, set a title, topic, difficulty, deadline, and assign to an entire class or selected students. Track submissions and score them." },
    { q: "How do I host a live debate?", a: "Hosters use the Host Debate page to schedule an event. Once open for registration, students can apply. On the day, go Live to manage speakers in real time." },
    { q: "Is my data saved?", a: "Your data (sessions, profiles, classes) is stored locally in your browser via localStorage, so it persists across page reloads on this device." },
  ];

  const faqResult = faqs.filter((f) => !q || f.q.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader title="Help & About" subtitle="Get the most out of AI Debate Coach." />

      <Tabs
        tabs={[
          { key: "faq", label: "FAQ" },
          { key: "getting-started", label: "Getting started" },
          { key: "about", label: "About" },
          { key: "contact", label: "Contact us" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "faq" && (
        <div className="space-y-4">
          <div className="max-w-md"><Input placeholder="Search FAQs…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          {faqResult.length === 0 ? (
            <Card><div className="p-6 text-sm text-slate-400">No matching questions. Try a different search.</div></Card>
          ) : (
            <div className="space-y-3">
              {faqResult.map((f) => (
                <Card key={f.q}>
                  <CardHeader><CardTitle>{f.q}</CardTitle></CardHeader>
                  <CardContent><p className="text-sm text-slate-500 dark:text-slate-400">{f.a}</p></CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "getting-started" && (
        <Card>
          <CardHeader><CardTitle>Quick start guide</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { t: "For students", items: ["Create an account and log in", "Open Practice to run an AI debate", "Review your Analysis and History", "Follow Learning tracks to level up"] },
              { t: "For educators", items: ["Create a class and share the join code", "Add students by email", "Assign debates and track submissions", "Run a Live Class session"] },
              { t: "For hosters", items: ["Host a new debate with a topic & time", "Approve registrations", "Go live and rotate speakers", "Review your debate history"] },
            ].map((s, i) => (
              <div key={i} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{s.t}</p>
                <ol className="mt-2 list-inside list-decimal space-y-1 text-sm text-slate-500 dark:text-slate-400">
                  {s.items.map((it) => <li key={it}>{it}</li>)}
                </ol>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "about" && (
        <Card>
          <CardHeader><CardTitle>About AI Debate Coach</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <strong>AI Debate Coach & Presentation Analysis Platform</strong> helps students practice debating, educators organize classes and assignments, and hosters run live debate events. Powered by AI feedback, deep analytics, and logical fallacy detection, it makes becoming a strong public speaker accessible to everyone.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { i: "🎯", l: "AI Practice" },
                { i: "📊", l: "Analytics" },
                { i: "🏫", l: "Classrooms" },
                { i: "🏆", l: "Live Debates" },
              ].map((f) => (
                <div key={f.l} className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800">
                  <div className="text-2xl">{f.i}</div>
                  <p className="mt-1 text-sm font-medium">{f.l}</p>
                </div>
              ))}
            </div>
            <Badge variant="violet">Version 1.0.0 · Full-stack demo</Badge>
          </CardContent>
        </Card>
      )}

      {tab === "contact" && (
        <Card className="max-w-lg">
          <CardHeader><CardTitle>Get in touch</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {sent ? (
              <div className="text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl">📬</div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Message sent!</p>
                <p className="text-sm text-slate-400">We'll reply to you shortly.</p>
              </div>
            ) : (
              <>
                <div><label className="mb-1.5 block text-sm font-medium">Subject</label><Input placeholder="How can we help?" /></div>
                <div><label className="mb-1.5 block text-sm font-medium">Message</label><textarea className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" rows={4} placeholder="Describe your issue…" /></div>
                <Button onClick={() => setSent(true)}>Send message</Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
