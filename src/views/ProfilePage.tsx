"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { PageHeader } from "@/components/PageHeader";
import { Card, Button, Input, Textarea, Badge } from "@/components/ui";
import { Avatar } from "@/components/ui";

export function ProfilePage() {
  const { currentUser, updateUser, state } = useApp();
  const { toast } = useToast();
  const [name, setName] = useState(currentUser?.name || "");
  const [bio, setBio] = useState(currentUser?.bio || "");
  const [saving, setSaving] = useState(false);

  if (!currentUser) return null;

  const save = () => {
    setSaving(true);
    setTimeout(() => {
      updateUser({ name, bio });
      setSaving(false);
      toast("Profile updated", "success");
    }, 500);
  };

  const mySessions = state.sessions.filter((s) => s.userId === currentUser.id);
  const avg = mySessions.length ? Math.round(mySessions.reduce((a, s) => a + s.score, 0) / mySessions.length) : 0;
  const myDebates = state.debates.filter((d) => d.registrations.includes(currentUser.id));

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" subtitle="Manage your personal information." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 text-center">
          <div className="mx-auto mb-3 w-fit"><Avatar name={currentUser.name} color={currentUser.avatarColor} size="lg" /></div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{currentUser.name}</h2>
          <p className="text-sm text-slate-400">{currentUser.email}</p>
          <Badge variant="violet" className="mt-2 capitalize">{currentUser.role}</Badge>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800"><p className="text-lg font-bold text-slate-800 dark:text-white">{avg}</p><p className="text-[10px] text-slate-400">Avg score</p></div>
            <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800"><p className="text-lg font-bold text-slate-800 dark:text-white">{mySessions.length}</p><p className="text-[10px] text-slate-400">Debates</p></div>
            <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800"><p className="text-lg font-bold text-slate-800 dark:text-white">{myDebates.length}</p><p className="text-[10px] text-slate-400">Events</p></div>
          </div>
          <p className="mt-3 text-xs text-slate-400">Joined {new Date(currentUser.createdAt).toLocaleDateString()}</p>
        </Card>

        <Card className="lg:col-span-2">
          <div className="p-6">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Edit profile</h3>
            <div className="mt-4 space-y-4">
              <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Email" value={currentUser.email} disabled />
              <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="Tell others about yourself…" />
              <Button onClick={save} loading={saving}>Save changes</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
