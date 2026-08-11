import type {
  AppState,
  User,
  DebateSession,
  Presentation,
  LearningTrack,
  NotificationItem,
  ClassModel,
  Assignment,
  DebateEvent,
} from "./types";

const STORAGE_KEY = "ai-debate-coach-state";

// ---------- Seed Data ----------

const now = new Date();
const daysAgo = (n: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

const defaultUsers: User[] = [
  {
    id: "u-student",
    name: "Alex Morgan",
    email: "student@demo.com",
    password: "password",
    role: "student",
    avatarColor: "bg-indigo-500",
    createdAt: daysAgo(60),
    bio: "Debate team member, passionate about policy discussion.",
  },
  {
    id: "u-educator",
    name: "Dr. Sarah Chen",
    email: "educator@demo.com",
    password: "password",
    role: "educator",
    avatarColor: "bg-violet-500",
    createdAt: daysAgo(120),
    bio: "Civics & public speaking educator.",
  },
  {
    id: "u-hoster",
    name: "Marcus Reed",
    email: "hoster@demo.com",
    password: "password",
    role: "hoster",
    avatarColor: "bg-blue-500",
    createdAt: daysAgo(90),
    bio: "Regional debate competition organizer.",
  },
  {
    id: "u-student2",
    name: "Jamie Lee",
    email: "jamie@class.com",
    password: "password",
    role: "student",
    avatarColor: "bg-emerald-500",
    createdAt: daysAgo(45),
  },
  {
    id: "u-student3",
    name: "Priya Patel",
    email: "priya@class.com",
    password: "password",
    role: "student",
    avatarColor: "bg-amber-500",
    createdAt: daysAgo(40),
  },
  {
    id: "u-student4",
    name: "Sam Rivera",
    email: "sam@class.com",
    password: "password",
    role: "student",
    avatarColor: "bg-rose-500",
    createdAt: daysAgo(35),
  },
];

const defaultSessions: DebateSession[] = [
  {
    id: "sess-1",
    userId: "u-student",
    topic: "Should social media platforms be banned for minors?",
    side: "proposition",
    difficulty: "intermediate",
    duration: 3,
    date: daysAgo(1),
    durationUsed: 172,
    score: 78,
    confidence: 85,
    pace: 72,
    eyeContact: 64,
    logic: 91,
    evidence: 76,
    rebuttal: 69,
    delivery: 80,
    analysis: {
      argumentStrength: 82, evidenceQuality: 76, logic: 91, confidence: 85,
      speakingPace: 72, fillerWords: 14, relevance: 88, rebuttalQuality: 69,
    },
    transcript: [
      { speaker: "you", text: "We know that social media companies design their platforms to maximize dwell time using addictive algorithms.", time: 2 },
      { speaker: "ai", text: "Counterargument: You claim addictiveness, but is it fair to blame the platform rather than the parent's responsibility to monitor usage?", time: 40 },
      { speaker: "you", text: "Counter-example: Public health studies show teen anxiety rising directly alongside algorithmic feed adoption.", time: 78 },
    ],
    aiResponse: "Strong opening with a credible source-backed claim. Watch interjections 'um' (14 instances) — pause instead.",
    feedback: "Your logic chain was excellent. Add one more concrete statistic to anchor your evidence section. Slow down 20% during rebuttals to allow points to land.",
    strengths: ["Clear thesis", "Strong evidence chain", "Confident delivery"],
    weaknesses: ["Filler words", "Rushed rebuttals", "Limited audience scanning"],
    recommendations: [
      "Add one source-backed statistic before your main claim.",
      "Pause for two seconds after every key argument.",
      "Use a signpost phrase before rebuttals.",
    ],
    fallacies: [
      { type: "Slippery slope", text: "If we ban social media, next they'll ban all internet access.", explanation: "This implies a chain of events without supporting evidence." },
    ],
  },
  {
    id: "sess-2",
    userId: "u-student",
    topic: "Should every citizen be required to perform one year of national service?",
    side: "opposition",
    difficulty: "beginner",
    duration: 2,
    date: daysAgo(3),
    durationUsed: 108,
    score: 71,
    confidence: 78,
    pace: 68,
    eyeContact: 58,
    logic: 74,
    evidence: 66,
    rebuttal: 61,
    delivery: 73,
    analysis: {
      argumentStrength: 70, evidenceQuality: 66, logic: 74, confidence: 78,
      speakingPace: 68, fillerWords: 22, relevance: 76, rebuttalQuality: 61,
    },
    transcript: [
      { speaker: "you", text: "Mandatory service limits personal freedom and forces people into incompatible roles.", time: 2 },
      { speaker: "ai", text: "Follow-up: What about civic duty? Doesn't society rely on shared contribution?", time: 45 },
    ],
    aiResponse: "Good principled angle. Reduce filler words — 'like' and 'um' appeared frequently.",
    feedback: "You argued a clear value-based position. Strengthen with a concrete policy example like Taiwan's volunteer corps.",
    strengths: ["Ethical framing", "Warm delivery"],
    weaknesses: ["High filler word count", "Limited rebuttal depth"],
    recommendations: ["Practice a 5-second breathing reset before rebuttals.", "Use one statistic per argument."],
    fallacies: [],
  },
  {
    id: "sess-3",
    userId: "u-student",
    topic: "Is universal basic income the future of economic policy?",
    side: "proposition",
    difficulty: "advanced",
    duration: 5,
    date: daysAgo(7),
    durationUsed: 283,
    score: 85,
    confidence: 89,
    pace: 80,
    eyeContact: 74,
    logic: 93,
    evidence: 88,
    rebuttal: 82,
    delivery: 86,
    analysis: {
      argumentStrength: 87, evidenceQuality: 88, logic: 93, confidence: 89,
      speakingPace: 80, fillerWords: 6, relevance: 92, rebuttalQuality: 82,
    },
    transcript: [
      { speaker: "you", text: "Universal basic income removes the poverty trap and redefines the social safety net for the automation age.", time: 3 },
      { speaker: "ai", text: "Counterargument: Isn't that economically unsustainable? Who pays, and won't it disincentivize work?", time: 50 },
      { speaker: "you", text: "Studies from Finland and Kenya show recipients remain or increase employment while reporting lower stress.", time: 92 },
    ],
    aiResponse: "Outstanding. Evidence-backed refutation of the sustainability concern with real trials.",
    feedback: "Excellent performance. Your sourcing and pacing were strong — this is your best session to date.",
    strengths: ["Elite evidence quality", "Controlled pace", "Strong rebuttals"],
    weaknesses: ["Slightly low eye contact", "Could use more signposting"],
    recommendations: ["Vary pitch more during conclusions.", "Practice audience scanning exercises."],
    fallacies: [],
  },
  {
    id: "sess-4",
    userId: "u-student",
    topic: "Should remote work become the default for knowledge workers?",
    side: "opposition",
    difficulty: "intermediate",
    duration: 2,
    date: daysAgo(11),
    durationUsed: 115,
    score: 69,
    confidence: 71,
    pace: 64,
    eyeContact: 60,
    logic: 72,
    evidence: 70,
    rebuttal: 63,
    delivery: 70,
    analysis: {
      argumentStrength: 68, evidenceQuality: 70, logic: 72, confidence: 71,
      speakingPace: 64, fillerWords: 18, relevance: 74, rebuttalQuality: 63,
    },
    transcript: [
      { speaker: "you", text: "Team cohesion and mentorship degrade when everyone is remote.", time: 2 },
      { speaker: "ai", text: "Counter-example: Many companies report higher productivity fully remote.", time: 42 },
    ],
    aiResponse: "Reasonable point but you struggled when challenged. Practice flexible rebuttal pivots.",
    feedback: "Support your cohesion argument with measurable outcomes (retention, innovation metrics).",
    strengths: ["Relevance", "Clear structure"],
    weaknesses: ["Pacing", "Rebuttal flexibility"],
    recommendations: ["Practice counter-counter arguments.", "Slow your opening statement."],
    fallacies: [
      { type: "False dilemma", text: "It's either work in offices or lose all collaboration.", explanation: "The claim frames only two extreme outcomes." },
    ],
  },
];

const defaultTracks: LearningTrack[] = [
  { id: "trk-1", title: "Critical Thinking", description: "Identify fallacies, assess arguments, sharpen reasoning.", icon: "🧭", progress: 72, lessonsCompleted: 12, totalLessons: 16, level: "Intermediate" },
  { id: "trk-2", title: "Argument Building", description: "Structure claims, evidence, and warrants effectively.", icon: "🏛️", progress: 58, lessonsCompleted: 9, totalLessons: 15, level: "Intermediate" },
  { id: "trk-3", title: "Presentation Delivery", description: "Confidence, pacing, vocal variety, and presence.", icon: "🎤", progress: 81, lessonsCompleted: 15, totalLessons: 18, level: "Advanced" },
  { id: "trk-4", title: "Cross-questioning", description: "Ask sharp questions and handle hostile follow-ups.", icon: "⚡", progress: 34, lessonsCompleted: 5, totalLessons: 14, level: "Beginner" },
];

const defaultNotifications: NotificationItem[] = [
  { id: "ntf-1", userId: "u-student", title: "New AI feedback ready", message: "Your debate on 'Social media platforms' has a full report available.", time: "2 hours ago", read: false, type: "success" },
  { id: "ntf-2", userId: "u-student", title: "Streak preserved", message: "You practiced 4 days in a row. Keep it going!", time: "Yesterday", read: false, type: "info" },
  { id: "ntf-3", userId: "u-student", title: "New lesson available", message: "Critical Thinking: 'Spotting the Straw Man' is unlocked.", time: "2 days ago", read: true, type: "warning" },
  { id: "ntf-4", userId: "u-educator", title: "New class registration", message: "Sam Rivera joined your 'Debate Fundamentals' class.", time: "1 hour ago", read: false, type: "alert" },
  { id: "ntf-5", userId: "u-educator", title: "Assignment deadline", message: "'Argumentative Essay' closes tomorrow.", time: "3 hours ago", read: false, type: "warning" },
  { id: "ntf-6", userId: "u-hoster", title: "New registration", message: "Priya Patel registered for 'Regional Championship'.", time: "30 minutes ago", read: false, type: "success" },
];

const defaultClasses: ClassModel[] = [
  {
    id: "cls-1",
    educatorId: "u-educator",
    name: "Debate Fundamentals",
    description: "Foundations of argumentation, structure, and delivery for first-year students.",
    subject: "Civics",
    semester: "Spring 2026",
    joinCode: "DEB-101",
    createdAt: daysAgo(40),
    students: ["u-student", "u-student2", "u-student3"],
    announcements: [
      { id: "ann-1", title: "Welcome!", content: "Welcome to Debate Fundamentals. Review the syllabus and complete your onboarding lesson.", date: daysAgo(38) },
      { id: "ann-2", title: "Reminder: Live class Thursday", content: "We'll hold a live debate practice this Thursday at 3pm using the Live Class room.", date: daysAgo(2) },
    ],
  },
  {
    id: "cls-2",
    educatorId: "u-educator",
    name: "Advanced Forensics",
    description: "Competitive debate strategy, case construction, and cross-examination.",
    subject: "Speech & Debate",
    semester: "Spring 2026",
    joinCode: "ADV-204",
    createdAt: daysAgo(60),
    students: ["u-student", "u-student4"],
    announcements: [],
  },
];

const defaultAssignments: Assignment[] = [
  {
    id: "asn-1",
    classId: "cls-1",
    educatorId: "u-educator",
    title: "Argumentative Essay",
    description: "Write a five-paragraph argumentative essay on a given topic using (claim-evidence-warrant).",
    topic: "Gun control in America",
    instructions: "State your thesis, provide three evidence-backed points, and address one counterargument.",
    difficulty: "intermediate",
    duration: "3 minutes",
    deadline: daysAgo(3),
    createdAt: daysAgo(13),
    assignedTo: ["u-student", "u-student2", "u-student3"],
    submissions: [
      { studentId: "u-student", status: "submitted", score: 88, submittedAt: daysAgo(4) },
      { studentId: "u-student2", status: "submitted", score: 74, submittedAt: daysAgo(4) },
      { studentId: "u-student3", status: "late", score: 66, submittedAt: daysAgo(1) },
    ],
  },
  {
    id: "asn-2",
    classId: "cls-1",
    educatorId: "u-educator",
    title: "Mini Debate Video",
    description: "Record a 2-minute speech defending your position on a current affairs topic.",
    topic: "Universal Basic Income",
    instructions: "Use one statistic, one counter, and a strong conclusion.",
    difficulty: "beginner",
    duration: "2 minutes",
    deadline: daysAgo(9),
    createdAt: daysAgo(20),
    assignedTo: ["u-student", "u-student2", "u-student3"],
    submissions: [
      { studentId: "u-student", status: "submitted", score: 91, submittedAt: daysAgo(10) },
      { studentId: "u-student2", status: "submitted", score: 79, submittedAt: daysAgo(9) },
    ],
  },
];

const defaultDebates: DebateEvent[] = [
  {
    id: "dbt-1",
    hosterId: "u-hoster",
    title: "Regional Championship",
    topic: "Artificial intelligence should be regulated internationally.",
    type: "registered",
    date: daysAgo(6),
    time: "19:00",
    format: "Parliamentary",
    status: "completed",
    maxParticipants: 32,
    description: "Annual regional championship for qualifying school teams.",
    registrations: ["u-student", "u-student2", "u-student4"],
  },
  {
    id: "dbt-2",
    hosterId: "u-hoster",
    title: "Fornightly Open Debate",
    topic: "Mandatory vaccination for public school attendance.",
    type: "fornightly",
    date: daysAgo(2),
    time: "17:00",
    format: "Lincoln-Douglas",
    status: "completed",
    maxParticipants: 16,
    description: "Open-to-all fortnightly single-speaker debate.",
    registrations: ["u-student3", "u-student2"],
  },
  {
    id: "dbt-3",
    hosterId: "u-hoster",
    title: "Lunchtime Showdown",
    topic: "Remote work should be the default.",
    type: "lunch",
    date: daysAgo(3),
    time: "12:30",
    format: "Open Forum",
    status: "completed",
    maxParticipants: 12,
    description: "Casual lunchtime debate open to all.",
    registrations: ["u-student"],
  },
  {
    id: "dbt-4",
    hosterId: "u-hoster",
    title: "Overnight Championship",
    topic: "Cell phones should be banned in schools.",
    type: "overnight",
    date: daysAgo(-8),
    time: "21:00",
    format: "Parliamentary",
    status: "scheduled",
    maxParticipants: 24,
    description: "Night-time bracket tournament over two rounds.",
    registrations: ["u-student", "u-student4"],
  },
];

const seedState: AppState = {
  users: defaultUsers,
  sessions: defaultSessions,
  presentations: [],
  tracks: defaultTracks,
  notifications: defaultNotifications,
  classes: defaultClasses,
  assignments: defaultAssignments,
  debates: defaultDebates,
};

// ---------- Store logic ----------

function loadState(): AppState {
  if (typeof window === "undefined") return seedState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedState));
      return seedState;
    }
    const parsed = JSON.parse(raw);
    return { ...seedState, ...parsed };
  } catch {
    return seedState;
  }
}

let state: AppState = loadState();
const listeners = new Set<() => void>();

function persist() {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export function getState(): AppState {
  return state;
}

export function updateState(updater: (prev: AppState) => AppState) {
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useStoreSnapshot() {
  return state;
}

// ---------- ID helper ----------

export function uid(prefix = "id"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

// ---------- Convenience helpers ----------

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  const id = window.localStorage.getItem("debate-current-user");
  if (!id) return null;
  return state.users.find((u) => u.id === id) || null;
}

export function setCurrentUser(userId: string | null) {
  if (userId === null) window.localStorage.removeItem("debate-current-user");
  else window.localStorage.setItem("debate-current-user", userId);
}
