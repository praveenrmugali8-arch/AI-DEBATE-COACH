export type Role = "student" | "educator" | "hoster";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  avatarColor: string;
  createdAt: string;
  bio?: string;
}

export interface DebateSession {
  id: string;
  userId: string;
  topic: string;
  side: "proposition" | "opposition";
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: number; // minutes
  date: string;
  durationUsed: number; // seconds
  score: number; // 0-100
  confidence: number;
  pace: number;
  eyeContact: number;
  logic: number;
  evidence: number;
  rebuttal: number;
  delivery: number;
  analysis: {
    argumentStrength: number;
    evidenceQuality: number;
    logic: number;
    confidence: number;
    speakingPace: number;
    fillerWords: number;
    relevance: number;
    rebuttalQuality: number;
  };
  transcript: TranscriptEntry[];
  aiResponse: string;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  fallacies: DetectedFallacy[];
}

export interface TranscriptEntry {
  speaker: "you" | "ai";
  text: string;
  time: number;
}

export interface DetectedFallacy {
  type: string;
  text: string;
  explanation: string;
}

export interface Presentation {
  id: string;
  userId: string;
  title: string;
  type: "video" | "audio" | "upload" | "recorded";
  duration: string;
  date: string;
  overallScore: number;
  delivery: { confidence: number; pace: number; volume: number; pauses: number; fillerWords: number };
  communication: { clarity: number; engagement: number; structure: number; audienceConnection: number };
  visual: { eyeContact: number; posture: number; facialExpression: number; gestures: number };
  content: { logic: number; evidence: number; structure: number; argumentQuality: number };
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export interface LearningTrack {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  lessonsCompleted: number;
  totalLessons: number;
  level: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "info" | "success" | "warning" | "alert";
}

export interface ClassModel {
  id: string;
  educatorId: string;
  name: string;
  description: string;
  subject: string;
  semester: string;
  joinCode: string;
  createdAt: string;
  students: string[]; // user ids
  announcements: Announcement[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface Assignment {
  id: string;
  classId: string;
  educatorId: string;
  title: string;
  description: string;
  topic: string;
  instructions: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: string;
  deadline: string;
  createdAt: string;
  assignedTo: string[]; // student ids
  submissions: Submission[];
}

export interface Submission {
  studentId: string;
  status: "submitted" | "pending" | "late";
  score: number | null;
  submittedAt: string | null;
}

export interface DebateEvent {
  id: string;
  hosterId: string;
  title: string;
  topic: string;
  type: "lunch" | "fornightly" | "overnight" | "virtual" | "registered";
  date: string;
  time: string;
  format: string;
  status: "scheduled" | "live" | "completed" | "cancelled";
  maxParticipants: number;
  description: string;
  registrations: string[]; // student ids
}

export interface Attend {
  studentId: string;
  date: string;
  present: boolean;
}

export interface AppState {
  users: User[];
  sessions: DebateSession[];
  presentations: Presentation[];
  tracks: LearningTrack[];
  notifications: NotificationItem[];
  classes: ClassModel[];
  assignments: Assignment[];
  debates: DebateEvent[];
}
