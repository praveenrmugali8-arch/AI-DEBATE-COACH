"use client";

import { useState } from "react";
import { useApp } from "@/components/AppProviders";
import { AppProviders } from "@/components/AppProviders";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { LoginPage } from "@/components/auth/AuthPages";
import { DashboardPage } from "@/views/DashboardPage";
import { PracticeSetup } from "@/views/PracticeSetup";
import { DebateRoomPage } from "@/views/DebateRoomPage";
import { HistoryPage } from "@/views/HistoryPage";
import { AnalyticsPage } from "@/views/AnalyticsPage";
import { PresentationPage } from "@/views/PresentationPage";
import { LearningPage } from "@/views/LearningPage";
import { ClassesPage } from "@/views/ClassesPage";
import { StudentsPage } from "@/views/StudentsPage";
import { AssignmentsPage } from "@/views/AssignmentsPage";
import { EducatorAnalyticsPage } from "@/views/EducatorAnalyticsPage";
import { LiveClassPage } from "@/views/LiveClassPage";
import { HostDebatePage } from "@/views/HostDebatePage";
import { ScheduledDebatesPage } from "@/views/ScheduledDebatesPage";
import { RegistrationsPage } from "@/views/RegistrationsPage";
import { LiveDebatesPage } from "@/views/LiveDebatesPage";
import { HosterLiveVideoPage } from "@/views/HosterLiveVideoPage";
import { HosterHistoryPage } from "@/views/HosterHistoryPage";
import { NotificationsPage } from "@/views/NotificationsPage";
import { ProfilePage } from "@/views/ProfilePage";
import { SettingsPage } from "@/views/SettingsPage";
import { HelpPage } from "@/views/HelpPage";

export function App() {
  const { currentUser } = useApp();

  if (!currentUser) return <LoginPage />;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <MainRouter />
    </div>
  );
}

function MainRouter() {
  const [route, setRoute] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser } = useApp();

  if (!currentUser) return null;

  const navigate = (p: string) => {
    setRoute(p);
  };

  const allowed = (p: string): boolean => {
    if (currentUser.role === "student") {
      return ["dashboard", "practice", "debate-room", "history", "analytics", "presentation", "learning", "notifications", "profile", "settings", "help"].includes(p);
    }
    if (currentUser.role === "educator") {
      return ["dashboard", "classes", "students", "assignments", "analytics", "live-class", "presentation", "notifications", "profile", "settings", "help"].includes(p);
    }
    return ["dashboard", "host-debate", "scheduled", "registrations", "live-video", "live-debates", "debate-history", "notifications", "profile", "settings", "help"].includes(p);
  };

  const safeRoute = allowed(route) ? route : "dashboard";

  return (
    <div className="flex w-full">
      <Sidebar current={safeRoute} onNavigate={navigate} open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenu={() => setMobileOpen(true)} onNavigate={navigate} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div key={safeRoute} className="animate-fade-in mx-auto max-w-7xl">
            {safeRoute === "dashboard" && <DashboardPage onNavigate={navigate} />}
            {safeRoute === "practice" && <PracticeSetup onNavigate={navigate} />}
            {safeRoute === "debate-room" && <DebateRoomPage onNavigate={navigate} />}
            {safeRoute === "history" && <HistoryPage onNavigate={navigate} />}
            {safeRoute === "analytics" && (currentUser.role === "educator" ? <EducatorAnalyticsPage /> : <AnalyticsPage />)}
            {safeRoute === "presentation" && <PresentationPage />}
            {safeRoute === "learning" && <LearningPage />}
            {safeRoute === "classes" && <ClassesPage onNavigate={navigate} />}
            {safeRoute === "students" && <StudentsPage />}
            {safeRoute === "assignments" && <AssignmentsPage />}
            {safeRoute === "live-class" && <LiveClassPage />}
            {safeRoute === "host-debate" && <HostDebatePage />}
            {safeRoute === "scheduled" && <ScheduledDebatesPage />}
            {safeRoute === "registrations" && <RegistrationsPage />}
            {safeRoute === "live-video" && <HosterLiveVideoPage />}
            {safeRoute === "live-debates" && <LiveDebatesPage />}
            {safeRoute === "debate-history" && <HosterHistoryPage />}
            {safeRoute === "notifications" && <NotificationsPage onNavigate={navigate} />}
            {safeRoute === "profile" && <ProfilePage />}
            {safeRoute === "settings" && <SettingsPage onNavigate={navigate} />}
            {safeRoute === "help" && <HelpPage />}
          </div>
        </main>
      </div>
    </div>
  );
}

export function RootApp() {
  return (
    <ToastProvider>
      <AppProviders>
        <App />
      </AppProviders>
    </ToastProvider>
  );
}
