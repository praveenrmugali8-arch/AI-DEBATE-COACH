"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProviders";
import { useToast } from "@/components/ui/ToastProvider";
import { Avatar, Badge } from "@/components/ui";
import type { User } from "@/lib/types";

interface Participant {
  id: string;
  name: string;
  color: string;
  role: string;
  muted: boolean;
  camOff: boolean;
  speaking: boolean;
  isHost?: boolean;
}

interface Props {
  title: string;
  subtitle?: string;
  participants: User[];
  host: User;
  onEnd: () => void;
  variant?: "educator" | "hoster";
}

// Pre-generated deterministic avatars for simulated feeds
const GRADIENTS = [
  "from-indigo-500 to-violet-600",
  "from-sky-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-violet-500 to-purple-600",
  "from-cyan-500 to-sky-600",
  "from-lime-500 to-green-600",
];

export function LiveVideoRoom({ title, subtitle, participants, host, onEnd, variant = "educator" }: Props) {
  const { currentUser } = useApp();
  const { toast } = useToast();
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [activeSpeakerId, setActiveSpeakerId] = useState<string | null>(host.id);
  const [messages, setMessages] = useState<{ name: string; text: string; mine?: boolean }[]>([
    { name: "System", text: `${variant === "educator" ? "Class" : "Debate"} started — welcome everyone! 🎬` },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [raised, setRaised] = useState<Record<string, boolean>>({});
  const [reactions, setReactions] = useState<Record<string, { emoji: string; key: number }>>({});
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  // Build participant list (host + seeded others)
  const list: Participant[] = [
    { id: host.id, name: host.name, color: host.avatarColor, role: variant === "educator" ? "Host" : "Hoster", muted: false, camOff: false, speaking: activeSpeakerId === host.id, isHost: true },
    ...participants.map((p, i) => ({
      id: p.id,
      name: p.name,
      color: p.avatarColor,
      role: "participant",
      muted: i % 3 === 1,
      camOff: i % 4 === 2,
      speaking: activeSpeakerId === p.id,
    })),
  ];

  const roundRobin = () => {
    const idx = list.findIndex((l) => l.id === activeSpeakerId);
    const next = list[(idx + 1) % list.length];
    setActiveSpeakerId(next.id);
  };

  const toggleRaise = (pid: string) => {
    setRaised((r) => ({ ...r, [pid]: !r[pid] }));
    const p = list.find((l) => l.id === pid);
    if (p && pid === currentUser?.id) toast(raised[pid] ? "Hand lowered" : "Hand raised ✋", "info");
    else if (p) toast(`${p.name} raised their hand`, "info");
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    setMessages((m) => [...m, { name: currentUser?.name || "You", text: chatInput.trim(), mine: true }]);
    setChatInput("");
  };

  const toggleShare = () => {
    setSharing((s) => !s);
    toast(sharing ? "Stopped sharing screen" : "Sharing your screen 📺", "info");
  };

  const fireReaction = (emoji: string) => {
    if (!currentUser) return;
    setReactions((r) => ({ ...r, [currentUser.id]: { emoji, key: Date.now() } }));
    setTimeout(() => setReactions((r) => {
      const n = { ...r };
      delete n[currentUser.id];
      return n;
    }), 1600);
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="animate-fade-up flex h-full flex-col gap-3">
      {/* Top control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg">
            {variant === "educator" ? "🏫" : "🏆"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">{title}</p>
              <span className="flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                <span className="h-1.5 w-1.5 animate-record rounded-full bg-rose-500" /> REC
              </span>
            </div>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {mm}:{ss}
          </span>
          <span className="hidden items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500 sm:flex dark:bg-slate-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> {list.length} online
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-3">
        {/* Main video grid */}
        <div className="min-w-0 flex-1 overflow-y-auto">
          <div className={sharing ? "grid gap-3" : `grid gap-3 ${list.length <= 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {sharing && (
              <div className="col-span-full animate-scale-in relative grid min-h-[220px] place-items-center rounded-2xl bg-slate-900 p-6 text-center">
                <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-black/40 px-2 py-1 text-[10px] font-semibold text-rose-300">
                  <span className="h-1.5 w-1.5 animate-record rounded-full bg-rose-400" /> Presenting
                </div>
                <div className="w-full overflow-hidden rounded-xl border border-white/10">
                  <div className="mx-auto h-40 w-full max-w-xl rounded-xl border-4 border-dashed border-white/20 bg-gradient-to-br from-indigo-900/60 to-violet-900/60 p-4 text-center">
                    <p className="mt-4 text-sm font-semibold text-white/80">Debate Resolution · Evidence · Counterpoints</p>
                    <p className="mt-1 text-xs text-white/50">AI Debate Coach presentation canvas</p>
                    <div className="mx-auto mt-3 h-3 w-3/4 rounded-full bg-white/20" />
                    <div className="mx-auto mt-2 h-3 w-1/2 rounded-full bg-white/10" />
                  </div>
                </div>
                <p className="absolute bottom-3 rounded-md bg-black/40 px-2 py-1 text-xs text-white/70">You are presenting</p>
              </div>
            )}
            {list.map((p) => (
              <VideoTile
                key={p.id}
                participant={p}
                isSelf={p.id === currentUser?.id}
                raised={!!raised[p.id]}
                reaction={reactions[p.id]}
                onToggleRaise={(e) => { e.stopPropagation(); toggleRaise(p.id); }}
              />
            ))}
          </div>
        </div>

        {/* Chat panel with slide-in */}
        <aside className={`${chatOpen ? "slide-in-right block w-72 shrink-0" : "hidden"} animate-slide-right flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900`}>
          <div className="flex items-center justify-between border-b border-slate-100 p-3 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Live Chat</p>
            <button onClick={() => setChatOpen(false)} className="rounded-md p-1 text-slate-400 hover:bg-slate-100">✕</button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {messages.map((m, i) => (
              <div key={i} className={`animate-fade-up max-w-[95%] rounded-xl px-3 py-1.5 text-sm ${m.mine ? "ml-auto bg-indigo-600 text-white" : m.name === "System" ? "bg-slate-100 text-slate-500 dark:bg-slate-800" : "bg-slate-100 text-slate-700 dark:bg-slate-800"}`}>
                {m.name !== "System" && m.name !== currentUser?.name && <p className="text-[10px] font-bold opacity-70">{m.name}</p>}
                {m.text}
              </div>
            ))}
          </div>
          <div className="flex gap-2 border-t border-slate-100 p-2 dark:border-slate-800">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendChat()}
              placeholder="Send a message…"
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button onClick={sendChat} className="rounded-lg bg-indigo-600 px-2.5 text-white hover:bg-indigo-700">➤</button>
          </div>
        </aside>
      </div>

      {/* Bottom control bar */}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <ControlButton active={!muted} onClick={() => { setMuted(!muted); toast(muted ? "Microphone on" : "Microphone muted 🔇", "info"); }} label={muted ? "Unmute" : "Mute"} icon={muted ? "🔇" : "🎙️"} toggled={!muted} />
        <ControlButton active={!camOff} onClick={() => { setCamOff(!camOff); toast(camOff ? "Camera on" : "Camera off 📷", "info"); }} label={camOff ? "Camera on" : "Camera off"} icon={camOff ? "📷" : "🎥"} toggled={!camOff} />
        <ControlButton active onClick={toggleShare} label={sharing ? "Stop share" : "Share screen"} icon="🖥️" toggled={sharing} />
        <ControlButton active onClick={() => { setChatOpen(!chatOpen); }} label={chatOpen ? "Hide chat" : "Chat"} icon="💬" toggled={chatOpen} />
        <ControlButton active={false} onClick={roundRobin} label="Next speaker" icon="⏭️" toggled={false} />
        <div className="mx-1 flex items-center gap-1">
          {["👍", "👏", "🎉", "🔥"].map((emo) => (
            <button key={emo} onClick={() => fireReaction(emo)} className="rounded-lg p-2 text-lg transition-transform duration-150 hover:scale-125 active:scale-95" title={`React ${emo}`}>{emo}</button>
          ))}
        </div>
        <button onClick={onEnd} className="ml-2 flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-rose-700 active:scale-95">
          <span className="h-2.5 w-2.5 rounded-full bg-white/80" /> End session
        </button>
      </div>
    </div>
  );
}

function VideoTile({
  participant,
  isSelf,
  raised,
  reaction,
  onToggleRaise,
}: {
  participant: Participant;
  isSelf: boolean;
  raised: boolean;
  reaction?: { emoji: string; key: number };
  onToggleRaise: (e: React.MouseEvent) => void;
}) {
  const gradient = GRADIENTS[Math.abs(participant.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % GRADIENTS.length];
  return (
    <div className={`animate-scale-in relative aspect-video overflow-hidden rounded-2xl transition-all duration-200 ${participant.speaking ? "speaking-ring" : ""}`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} ${participant.camOff ? "opacity-40" : ""} transition-opacity duration-150`} />
      {/* Simulated feed noise/tile content */}
      {!participant.camOff && (
        <div className="absolute inset-0 flex items-center justify-center opacity-25">
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="h-2 w-2 rounded-sm bg-white/30" />
            ))}
          </div>
        </div>
      )}

      {/* Reaction bubble */}
      {reaction && (
        <div key={reaction.key} className="absolute left-4 top-1/2 z-20 -translate-y-1/2 animate-modal text-4xl">
          {reaction.emoji}
        </div>
      )}

      {/* Speaking equalizer */}
      {participant.speaking && !participant.muted && (
        <div className="absolute right-3 top-2.5 z-10 flex h-5 items-end gap-0.5 rounded-md bg-black/40 px-1.5 py-1">
          <span className="eq-bar h-2 w-0.5 rounded bg-emerald-400" />
          <span className="eq-bar h-1.5 w-0.5 rounded bg-emerald-400" />
          <span className="eq-bar h-2.5 w-0.5 rounded bg-emerald-400" />
        </div>
      )}

      {/* Avatar when camera off */}
      {participant.camOff ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-2xl backdrop-blur">
            <Avatar name={participant.name} color="bg-slate-700" size="lg" />
          </div>
        </div>
      ) : (
        <div className="absolute inset-x-0 top-1/2 flex justify-center opacity-20">
          <Avatar name={participant.name} color="bg-white/40" size="lg" />
        </div>
      )}

      {/* Name + status */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-6">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-xs font-semibold text-white">{participant.name}</span>
          {participant.isHost && <span className="rounded bg-amber-400 px-1 text-[9px] font-bold text-black">HOST</span>}
          {isSelf && <span className="rounded bg-white/20 px-1 text-[9px] font-bold text-white">YOU</span>}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {raised && <span className="rounded-md bg-yellow-400 px-1.5 py-0.5 text-sm" title="hand raised">✋</span>}
          {participant.muted ? <span className="rounded-md bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">🎙️✕</span> : <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[10px] text-white">🎙️</span>}
          {participant.camOff ? <span className="rounded-md bg-slate-600 px-1.5 py-0.5 text-[10px] text-white">📷✕</span> : <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[10px] text-white">📷</span>}
        </div>
      </div>

      {/* Raise hand button for non-self participants */}
      {!isSelf && (
        <button
          onClick={onToggleRaise}
          title="Raise hand"
          className="absolute left-2 top-2 z-10 rounded-md bg-black/40 p-1 text-xs text-white opacity-0 transition-opacity duration-150 hover:opacity-100"
        >
          ✋
        </button>
      )}
    </div>
  );
}

function ControlButton({ active, onClick, label, icon, toggled }: { active: boolean; onClick: () => void; label: string; icon: string; toggled: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all duration-150 active:scale-95 ${
        toggled ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      <span className="text-sm">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
