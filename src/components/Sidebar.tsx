"use client";

import { useApp } from "@/components/AppProviders";
import type { Role } from "@/lib/types";

interface NavItem {
  path: string;
  label: string;
  icon: string;
  group?: string;
}

const STUDENT_NAV: NavItem[] = [
  { path: "dashboard", label: "Dashboard", icon: "dashboard", group: "Overview" },
  { path: "practice", label: "Practice", icon: "practice", group: "Practice" },
  { path: "debate-room", label: "Debate Room", icon: "debate", group: "Practice" },
  { path: "history", label: "Debate History", icon: "history" },
  { path: "analytics", label: "Analytics", icon: "analytics" },
  { path: "presentation", label: "Presentation Analysis", icon: "presentation" },
  { path: "learning", label: "Learning", icon: "learning" },
];

const EDUCATOR_NAV: NavItem[] = [
  { path: "dashboard", label: "Dashboard", icon: "dashboard" },
  { path: "classes", label: "Classes", icon: "classes" },
  { path: "students", label: "Students", icon: "students" },
  { path: "assignments", label: "Assignments", icon: "assignments" },
  { path: "analytics", label: "Analytics", icon: "analytics" },
  { path: "live-class", label: "Live Class", icon: "live" },
];

const HOSTER_NAV: NavItem[] = [
  { path: "dashboard", label: "Dashboard", icon: "dashboard" },
  { path: "host-debate", label: "Host Debate", icon: "host" },
  { path: "scheduled", label: "Scheduled Debates", icon: "scheduled" },
  { path: "registrations", label: "Registrations", icon: "registrations" },
  { path: "live-video", label: "Live Video Debate", icon: "video" },
  { path: "live-debates", label: "Live Debates", icon: "live" },
  { path: "debate-history", label: "Debate History", icon: "history" },
];

const COMMON_NAV: NavItem[] = [
  { path: "notifications", label: "Notifications", icon: "notifications" },
  { path: "profile", label: "Profile", icon: "profile" },
  { path: "settings", label: "Settings", icon: "settings" },
  { path: "help", label: "Help / About", icon: "help" },
];

function getNav(role: Role): NavItem[] {
  switch (role) {
    case "student": return STUDENT_NAV;
    case "educator": return EDUCATOR_NAV;
    case "hoster": return HOSTER_NAV;
  }
}

import type { ReactNode } from "react";

const Icons: Record<string, ReactNode> = {
  dashboard: <path d="M3 3h8v8H3zM13 3h8v5h-8zM13 12h8v9h-8zM3 15h8v6H3z" />,
  practice: <path d="M12 3l7 4v5c0 4.4-3.1 7.6-7 8-3.9-.4-7-3.6-7-8V7l7-4z" />,
  debate: <path d="M12 2l2.2 4.1 4.8.8-3.5 3.5.8 4.8-4.3-2.2-4.3 2.2.8-4.8L5 6.9l4.8-.8z" />,
  history: <path d="M4 12a8 8 0 1 0 3-6.2M4 12V4m0 8H2m2 0H4" />,
  analytics: <path d="M3 20h18M5 17V10m5 7V6m5 11v-5m5 5V3" />,
  presentation: <path d="M2 3h20v13H2zM8 20h8m-4-4v4" />,
  learning: <path d="M4 6h16v3H4zM4 10h12v3H4zM6 14h7v3H6z" />,
  classes: <path d="M2 3h20v15H2zM8 22h8M12 18v4" />,
  students: <path d="M12 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM4 22a8 8 0 0 1 16 0" />,
  assignments: <path d="M6 3h12v18H6zM14 3v6l-2-1-2 1V3M9 12h6M9 15h6" />,
  live: <path d="M8 5l8 7-8 7z" />,
  video: <path d="M15 5H3v14h12zM15 9l6-3v12l-6-3zM7 12h2m-1-1v2" />,
  host: <path d="M8 3h8v18H8zM12 3v18M3 3h2v18H3zM19 3h2v18h-2z" />,
  scheduled: <path d="M6 2v2m12-2v2M2 8h20M4 4h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 13h6m-6 4h4" />,
  registrations: <path d="M8 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm12 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM8 12c-4 0-6 2-6 4v4h12v-4c0-2-2-4-6-4zm12 0c-1 0-2 .3-2.8.7 1.8 1.3 2.8 2.8 2.8 4v4h6v-4c0-2-2-4-6-4z" />,
  notifications: <path d="M5 10a7 7 0 0 1 14 0v6l2 3H3l2-3zM10 21h4" />,
  profile: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 3c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z" />,
  settings: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 12h4m8 0h8" />,
  help: <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-16v2m0 4h.01" />,
};

export function Sidebar({
  current,
  onNavigate,
  open,
  onClose,
}: {
  current: string;
  onNavigate: (path: string) => void;
  open: boolean;
  onClose: () => void;
}) {
  const { currentUser } = useApp();
  if (!currentUser) return null;

  const roleNav = getNav(currentUser.role);

  const renderItem = (item: NavItem) => {
    const active = current === item.path;
    return (
      <button
        key={item.path}
        onClick={() => {
          onNavigate(item.path);
          onClose();
        }}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
          active
            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" className={active ? "stroke-indigo-600 dark:stroke-indigo-400" : "stroke-current"} fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {Icons[item.icon]}
        </svg>
        {item.label}
        {item.path === "notifications" && <NotificationDot />}
      </button>
    );
  };

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg">
            💬
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900 dark:text-white">AI Debate Coach</p>
            <p className="text-[11px] text-slate-400">Analysis Platform</p>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {currentUser.role === "student" ? "Student" : currentUser.role === "educator" ? "Educator" : "Hoster"} Menu
          </p>
          {roleNav.map(renderItem)}
          <p className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Account</p>
          {COMMON_NAV.map(renderItem)}
        </nav>

        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white ${currentUser.avatarColor}`}>
              {currentUser.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{currentUser.name}</p>
              <p className="truncate text-[11px] capitalize text-slate-400">{currentUser.role}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function NotificationDot() {
  const { currentUser, state } = useApp();
  const unread = currentUser ? state.notifications.filter((n) => n.userId === currentUser.id && !n.read).length : 0;
  if (unread === 0) return null;
  return (
    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
      {unread}
    </span>
  );
}
