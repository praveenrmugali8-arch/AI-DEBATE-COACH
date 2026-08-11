"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { Avatar } from "@/components/ui";

export function Header({ onMenu, onNavigate }: { onMenu: () => void; onNavigate: (p: string) => void }) {
  const { currentUser, state, toggleTheme, theme, logout, markNotificationsRead, addNotification } = useApp();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const myNotifs = useMemo(
    () => currentUser ? state.notifications.filter((n) => n.userId === currentUser.id) : [],
    [state.notifications, currentUser]
  );
  const unread = myNotifs.filter((n) => !n.read).length;

  if (!currentUser) return null;

  const handleLogout = () => {
    logout();
    addNotification({ title: "Signed out", message: "You have been securely signed out.", type: "info" });
    toast("Signed out successfully", "info");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 sm:px-6">
      <button
        onClick={onMenu}
        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>

      <div className="relative hidden max-w-xs flex-1 sm:block">
        <svg className="absolute left-3 top-2.5 stroke-slate-400" width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search debates, topics, students..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-sm outline-none transition-colors focus:border-indigo-400 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-800"
        />
        {query && (
          <div className="absolute left-0 right-0 top-11 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
            <SearchResults query={query} onNavigate={onNavigate} />
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          title="Toggle theme"
        >
          {theme === "light" ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen((o) => !o); if (!notifOpen) markNotificationsRead(); }}
            className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 10a7 7 0 0 1 14 0v6l2 3H3l2-3zM10 21h4" /></svg>
            {unread > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-12 z-40 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-800 animate-scale-in">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Notifications</p>
                  <button onClick={() => onNavigate("notifications")} className="text-xs font-medium text-indigo-600 hover:underline">View all</button>
                </div>
                {myNotifs.length === 0 ? (
                  <p className="px-2 py-4 text-center text-sm text-slate-400">No notifications</p>
                ) : (
                  <div className="max-h-72 overflow-y-auto">
                    {myNotifs.slice(0, 5).map((n) => (
                      <div key={n.id} className="mb-1 rounded-lg px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{n.title}</p>
                        <p className="text-xs text-slate-400">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Profile menu */}
        <div className="relative">
          <button onClick={() => setMenuOpen((o) => !o)} className="rounded-full transition-opacity hover:opacity-90">
            <Avatar name={currentUser.name} color={currentUser.avatarColor} size="sm" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-12 z-40 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800 animate-scale-in">
                <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-700">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{currentUser.name}</p>
                  <p className="text-xs text-slate-400">{currentUser.email}</p>
                </div>
                {[
                  { label: "Profile", p: "profile" },
                  { label: "Settings", p: "settings" },
                  { label: "Help / About", p: "help" },
                ].map((item) => (
                  <button
                    key={item.p}
                    onClick={() => { onNavigate(item.p); setMenuOpen(false); }}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="mt-1 border-t border-slate-100 pt-1 dark:border-slate-700">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function SearchResults({ query, onNavigate }: { query: string; onNavigate: (p: string) => void }) {
  const { state } = useApp();
  const q = query.toLowerCase();
  const results = state.sessions.filter(
    (s) => s.topic.toLowerCase().includes(q) || s.side.includes(q)
  ).slice(0, 5);
  if (results.length === 0) {
    return <p className="px-3 py-2 text-sm text-slate-400">No results for &ldquo;{query}&rdquo;</p>;
  }
  return (
    <div>
      {results.map((s) => (
        <button
          key={s.id}
          onClick={() => onNavigate("history")}
          className="block w-full rounded-lg px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <p className="truncate text-sm text-slate-700 dark:text-slate-200">{s.topic}</p>
          <p className="text-xs text-slate-400 capitalize">{s.side} · {s.score} pts</p>
        </button>
      ))}
    </div>
  );
}
