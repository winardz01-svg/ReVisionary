// Shared domain types for Revisionary.

export type Level = "HL" | "SL";
export type SubjectLevel = Level | "Core";
export type AcademicLevel = "DP1" | "DP2";
export type Difficulty = "easy" | "medium" | "hard";
export type Priority = "low" | "medium" | "high";
export type MasteryStatus = "strong" | "partial" | "needs-revision";
export type ThemePreference = "light" | "dark" | "system";

// ---------- Curriculum ----------

export interface Subject {
  id: string;
  name: string;
  shortName: string;
  group: string;
  groupNumber: number;
  color: string;
  hasHLSL: boolean;
}

export interface Topic {
  id: string;
  subjectId: string;
  code?: string;
  title: string;
  subtopics: string[];
}

export interface StudentSubject {
  subjectId: string;
  level: SubjectLevel;
}

// ---------- Profile & settings ----------

export interface StudentProfile {
  name: string;
  academicLevel: AcademicLevel;
  school: string;
  examSession: string;
  targetScore: number;
  subjects: StudentSubject[];
}

export interface AppSettings {
  theme: ThemePreference;
  dailyGoalMins: number;
  preferredSessionMins: number;
  notifications: {
    deadlines: boolean;
    studyReminders: boolean;
    weeklySummary: boolean;
  };
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  kind: "deadline" | "study" | "system";
  createdAt: string;
  read: boolean;
  href?: string;
}

// ---------- Learning ----------

export interface LearningMaterial {
  id: string;
  title: string;
  subjectId: string;
  topicId?: string;
  kind: "notes" | "upload" | "summary";
  content: string;
  createdAt: string;
  source: "student" | "ai";
}

export type ChatRole = "user" | "assistant" | "notice";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  subjectId: string;
  topicId?: string;
  topicLabel?: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface MindMapNode {
  id: string;
  label: string;
  note?: string;
  children: MindMapNode[];
}

export interface MindMap {
  id: string;
  title: string;
  subjectId: string;
  topicId?: string;
  root: MindMapNode;
  source: "demo" | "ai" | "manual";
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  type: "multiple-choice" | "short-answer";
  prompt: string;
  options?: string[];
  correctIndex?: number;
  modelAnswer?: string;
  explanation?: string;
}

export interface Quiz {
  id: string;
  title: string;
  subjectId: string;
  topicId?: string;
  difficulty: Difficulty;
  format: "multiple-choice" | "short-answer" | "mixed";
  questionCount: number;
  questions: QuizQuestion[];
  source: "demo-bank" | "ai";
  createdAt: string;
  completedAt?: string;
  answers?: Record<string, string>;
  /** Self-marked short answers (questionId -> true/false). */
  shortAnswerMarks?: Record<string, boolean>;
  score?: { correct: number; total: number };
}

// ---------- Practice ----------

export type PracticeQuestionType =
  | "multiple-choice"
  | "short-answer"
  | "structured"
  | "extended-response";

export interface StimulusTable {
  kind: "table";
  title?: string;
  columns: string[];
  rows: string[][];
}

export interface StimulusText {
  kind: "text" | "diagram";
  title?: string;
  body: string;
}

export type Stimulus = StimulusTable | StimulusText;

export interface MarkSchemePoint {
  id: string;
  text: string;
  marks: number;
}

export interface PracticeQuestion {
  id: string;
  subjectId: string;
  topicId: string;
  subtopic: string;
  level: Level;
  year: number;
  session: "May" | "November";
  paper: "Paper 1" | "Paper 2" | "Paper 3";
  questionNumber: string;
  type: PracticeQuestionType;
  difficulty: Difficulty;
  marks: number;
  prompt: string;
  stimulus?: Stimulus;
  options?: string[];
  answerIndex?: number;
  markScheme: MarkSchemePoint[];
  modelAnswer: string;
  syllabusRefs: string[];
  source: "original-demo" | "student-upload" | "licensed";
}

export interface AiFeedbackPoint {
  criterion: string;
  awarded: boolean;
  comment: string;
}

export interface AiFeedback {
  suggestedMarks: number;
  totalMarks: number;
  summary: string;
  points: AiFeedbackPoint[];
  missing: string[];
  improvements: string[];
  revisit: string[];
  generatedAt: string;
  model?: string;
}

export interface PracticeAttempt {
  questionId: string;
  answer: string;
  status: "in-progress" | "completed";
  savedForLater: boolean;
  selfScore?: number;
  selfChecked: boolean;
  aiFeedback?: AiFeedback;
  createdAt: string;
  updatedAt: string;
}

// ---------- Planning ----------

export type StudyTool =
  | "learn"
  | "tutor"
  | "summarizer"
  | "quiz"
  | "analogies"
  | "mind-map"
  | "diagnosis"
  | "council"
  | "practice"
  | "review"
  | "planning";

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string;
  topicId?: string;
  deadline: string; // YYYY-MM-DD (local)
  priority: Priority;
  durationMins: number;
  completed: boolean;
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  topicId?: string;
  tool: StudyTool;
  title: string;
  minutes: number;
  date: string; // YYYY-MM-DD (local)
  completed: boolean;
  source: "demo" | "live" | "planned";
  createdAt: string;
}

// ---------- Progress & reflection ----------

export interface ProgressRecord {
  id: string;
  subjectId: string;
  topicId: string;
  kind: "mastery";
  /** 0–100 mastery estimate for the topic. */
  value: number;
  recordedAt: string;
  source: "demo" | "practice" | "diagnosis" | "self";
}

export interface KnowledgeGapRecord {
  id: string;
  subjectId: string;
  topicId: string;
  status: MasteryStatus;
  evidence: string;
  recommendation: string;
  createdAt: string;
  source: "diagnosis" | "practice" | "demo" | "local-analysis";
}

export interface ReflectionEntry {
  id: string;
  /** 1 (not prepared) – 5 (very prepared). */
  prepared: number;
  /** 1 (light) – 5 (very heavy). */
  workload: number;
  prioritySubjectId?: string;
  note: string;
  createdAt: string;
}

export interface RecentTopic {
  subjectId: string;
  topicId: string;
  openedAt: string;
}

// ---------- Persisted app data ----------

export interface AppData {
  version: number;
  profile: StudentProfile;
  tasks: StudyTask[];
  sessions: StudySession[];
  attempts: Record<string, PracticeAttempt>;
  conversations: Conversation[];
  mindmaps: MindMap[];
  quizzes: Quiz[];
  materials: LearningMaterial[];
  progress: ProgressRecord[];
  gaps: KnowledgeGapRecord[];
  reflections: ReflectionEntry[];
  notifications: AppNotification[];
  settings: AppSettings;
  recentTopics: RecentTopic[];
  activeConversationId?: string;
}
