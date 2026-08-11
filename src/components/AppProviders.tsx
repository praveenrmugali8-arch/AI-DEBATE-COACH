"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getState, getCurrentUser, setCurrentUser, subscribe, uid, updateState } from "@/lib/store";
import type { AppState, Role, User } from "@/lib/types";

type Theme = "light" | "dark";

interface AppContextValue {
  currentUser: User | null;
  state: AppState;
  login: (email: string, password: string) => User | null;
  register: (name: string, email: string, password: string, role: Role) => User | null;
  logout: () => void;
  theme: Theme;
  toggleTheme: () => void;
  refresh: () => void;
  updateUser: (patch: Partial<User>) => void;
  addNotification: (n: Partial<import("@/lib/types").NotificationItem> & Pick<import("@/lib/types").NotificationItem, "title" | "message" | "type"> & { userId?: string }) => void;
  markNotificationsRead: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => getState());
  const [currentUser, setUser] = useState<User | null>(() => getCurrentUser());
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const unsub = subscribe(() => {
      setState({ ...getState() });
      setUser(getCurrentUser());
    });
    return () => { unsub(); };
  }, []);

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("debate-theme") as Theme | null;
    if (storedTheme) setTheme(storedTheme);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    window.localStorage.setItem("debate-theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  const refresh = useCallback(() => {
    setState({ ...getState() });
    setUser(getCurrentUser());
  }, []);

  const login = useCallback((email: string, password: string): User | null => {
    const st = getState();
    const user = st.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (user) {
      setCurrentUser(user.id);
      setUser(user);
      return user;
    }
    return null;
  }, []);

  const register = useCallback(
    (name: string, email: string, password: string, role: Role): User | null => {
      const st = getState();
      if (st.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return null;
      const colors = ["bg-indigo-500", "bg-violet-500", "bg-blue-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const newUser: User = {
        id: uid("u"),
        name,
        email,
        password,
        role,
        avatarColor: color,
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({ ...prev, users: [...prev.users, newUser] }));
      setCurrentUser(newUser.id);
      setUser(newUser);
      return newUser;
    },
    []
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((patch: Partial<User>) => {
    const st = getState();
    const user = st.users.find((u) => u.id === getCurrentUser()?.id);
    if (!user) return;
    updateState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === user.id ? { ...u, ...patch } : u)),
    }));
  }, []);

  const addNotification = useCallback((n: Partial<import("@/lib/types").NotificationItem> & Pick<import("@/lib/types").NotificationItem, "title" | "message" | "type"> & { userId?: string }) => {
    const st = getState();
    const targetUser = n.userId || getCurrentUser()?.id;
    if (!targetUser) return;
    const notification: import("@/lib/types").NotificationItem = {
      id: uid("ntf"),
      title: n.title,
      message: n.message,
      type: n.type,
      userId: targetUser,
      time: n.time || "Just now",
      read: n.read ?? false,
    };
    updateState((prev) => ({
      ...prev,
      notifications: [notification, ...prev.notifications],
    }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    const userId = getCurrentUser()?.id;
    if (!userId) return;
    updateState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === userId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const value: AppContextValue = {
    currentUser,
    state,
    login,
    register,
    logout,
    theme,
    toggleTheme,
    refresh,
    updateUser,
    addNotification,
    markNotificationsRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProviders");
  return ctx;
}
