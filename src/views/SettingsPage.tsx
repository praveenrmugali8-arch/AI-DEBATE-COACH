"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Tabs, Input, Select } from "@/components/ui";

export function SettingsPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { theme, toggleTheme, updateUser, logout } = useApp();
  const { toast } = useToast();
  const [tab, setTab] = useState("preferences");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notifSettings, setNotifSettings] = useState({ email: true, push: true, debate: true, streak: true, newsletter: false });

  const toggles: { k: keyof typeof notifSettings; l: string; d: string }[] = [
    { k: "email", l: "Email notifications", d: "Get debate reports by email" },
    { k: "push", l: "Push notifications", d: "Real-time alerts in the browser" },
    { k: "debate", l: "Debate reminders", d: "Reminders about scheduled debates" },
    { k: "streak", l: "Streak reminders", d: "Notify when you're about to lose a streak" },
    { k: "newsletter", l: "Product newsletter", d: "Occasional tips and feature updates" },
  ];

  const changePassword = () => {
    if (newPw.length < 6) return toast("New password too short", "error");
    if (newPw !== confirm) return toast("Passwords do not match", "error");
    updateUser({ password: newPw });
    toast("Password updated", "success");
    setCurrentPw(""); setNewPw(""); setConfirm("");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Customize your experience and account." />

      <Tabs
        tabs={[
          { key: "preferences", label: "Preferences" },
          { key: "appearance", label: "Appearance" },
          { key: "notifications", label: "Notifications" },
          { key: "security", label: "Security" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "preferences" && (
        <Card>
          <CardHeader><CardTitle>Preferences</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4 dark:border-slate-800">
              <div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">Default debate duration</p><p className="text-xs text-slate-400">Pre-selected on the practice page</p></div>
              <Select className="w-32"><option value="1">1 min</option><option value="2">2 min</option><option value="3">3 min</option><option value="5">5 min</option></Select>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4 dark:border-slate-800">
              <div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">Default side</p><p className="text-xs text-slate-400">Preferred debating position</p></div>
              <Select className="w-40"><option>Random</option><option>Proposition</option><option>Opposition</option></Select>
            </div>
            <Badge className="inline-flex">Locale: English (US)</Badge>
          </CardContent>
        </Card>
      )}

      {tab === "appearance" && (
        <Card>
          <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4 dark:border-slate-800">
              <div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">Theme</p><p className="text-xs text-slate-400">Switch between light and dark</p></div>
              <button onClick={toggleTheme} className={`relative h-7 w-14 rounded-full transition-colors ${theme === "dark" ? "bg-indigo-600" : "bg-slate-300"}`}>
                <span className={`absolute top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white transition-all ${theme === "dark" ? "left-8" : "left-1"} text-xs`}>{theme === "dark" ? "🌙" : "☀️"}</span>
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-400">Current theme: <span className="font-semibold capitalize">{theme}</span> mode</p>
          </CardContent>
        </Card>
      )}

      {tab === "notifications" && (
        <Card>
          <CardHeader><CardTitle>Notification preferences</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {toggles.map((t) => (
              <div key={t.k} className="flex items-center justify-between rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                <div><p className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.l}</p><p className="text-xs text-slate-400">{t.d}</p></div>
                <button onClick={() => setNotifSettings((s) => ({ ...s, [t.k]: !s[t.k] }))} className={`relative h-6 w-11 rounded-full transition-colors ${notifSettings[t.k as keyof typeof notifSettings] ? "bg-indigo-600" : "bg-slate-300"}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${notifSettings[t.k as keyof typeof notifSettings] ? "left-5.5" : "left-0.5"}`} />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "security" && (
        <Card className="max-w-lg">
          <CardHeader><CardTitle>Change password</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Input label="Current password" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} />
            <Input label="New password" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
            <Input label="Confirm new password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            <div className="flex gap-2">
              <Button onClick={changePassword}>Update password</Button>
              <Button variant="outline" onClick={() => { toast("Sessions revoked", "info"); }}>Sign out other devices</Button>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <Button variant="destructive" onClick={() => { logout(); onNavigate("dashboard"); }}>Logout of account</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
