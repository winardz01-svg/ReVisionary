"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AiFeedback,
  AppData,
  AppSettings,
  ChatMessage,
  Conversation,
  KnowledgeGapRecord,
  LearningMaterial,
  MindMap,
  PracticeAttempt,
  ProgressRecord,
  Quiz,
  ReflectionEntry,
  StudentProfile,
  StudentSubject,
  StudySession,
  StudyTask,
} from "@/types";
import { DATA_VERSION, createDemoData } from "@/lib/data/demo";
import { getPracticeQuestion } from "@/lib/data/questions";
import { applyTheme, THEME_STORAGE_KEY } from "@/lib/theme";
import { clamp, todayISO, uid } from "@/lib/utils";

const STORAGE_KEY = THEME_STORAGE_KEY;

type SettingsPatch = Partial<Omit<AppSettings, "notifications">> & {
  notifications?: Partial<AppSettings["notifications"]>;
};

export type NewTaskInput = {
  title: string;
  subjectId: string;
  topicId?: string;
  deadline: string;
  priority: StudyTask["priority"];
  durationMins: number;
  notes?: string;
};

export type NewSessionInput = Omit<StudySession, "id" | "createdAt">;

interface AppDataContextValue {
  data: AppData;
  hydrated: boolean;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  setSubjects: (subjects: StudentSubject[]) => void;
  updateSettings: (patch: SettingsPatch) => void;
  // Planner
  addTask: (input: NewTaskInput) => StudyTask;
  updateTask: (id: string, patch: Partial<StudyTask>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addSession: (input: NewSessionInput) => StudySession;
  // Practice
  saveAnswer: (questionId: string, answer: string, patch?: Partial<PracticeAttempt>) => void;
  toggleSaved: (questionId: string) => void;
  completeAttempt: (questionId: string, selfScore: number, minutes?: number) => void;
  setAiFeedback: (questionId: string, feedback: AiFeedback) => void;
  // Learning
  recordTopicOpen: (subjectId: string, topicId?: string) => void;
  createConversation: (input: { subjectId: string; topicId?: string; topicLabel?: string; title: string }) => Conversation;
  appendMessage: (conversationId: string, message: ChatMessage) => void;
  setActiveConversation: (id: string | undefined) => void;
  deleteConversation: (id: string) => void;
  saveMindMap: (map: MindMap) => void;
  deleteMindMap: (id: string) => void;
  saveQuiz: (quiz: Quiz) => void;
  addMaterial: (input: Omit<LearningMaterial, "id" | "createdAt">) => LearningMaterial;
  deleteMaterial: (id: string) => void;
  addProgress: (input: Omit<ProgressRecord, "id" | "recordedAt"> & { recordedAt?: string }) => void;
  addGap: (input: Omit<KnowledgeGapRecord, "id" | "createdAt">) => void;
  addReflection: (input: Omit<ReflectionEntry, "id" | "createdAt">) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // Data management
  resetAll: () => void;
  exportData: () => string;
  importData: (raw: string) => { ok: true } | { ok: false; message: string };
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

function loadStoredData(): AppData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== DATA_VERSION) return null;
    const base = createDemoData();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      settings: {
        ...base.settings,
        ...(parsed.settings ?? {}),
        notifications: { ...base.settings.notifications, ...(parsed.settings?.notifications ?? {}) },
      },
      attempts: parsed.attempts ?? {},
      conversations: parsed.conversations ?? [],
      mindmaps: parsed.mindmaps ?? [],
      quizzes: parsed.quizzes ?? [],
      materials: parsed.materials ?? [],
      progress: parsed.progress ?? [],
      gaps: parsed.gaps ?? [],
      reflections: parsed.reflections ?? [],
      notifications: parsed.notifications ?? [],
      recentTopics: parsed.recentTopics ?? [],
      tasks: parsed.tasks ?? [],
      sessions: parsed.sessions ?? [],
      version: DATA_VERSION,
    };
  } catch {
    return null;
  }
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => createDemoData());
  const [hydrated, setHydrated] = useState(false);

  // Load from LocalStorage once on mount.
  useEffect(() => {
    const stored = loadStoredData();
    if (stored) setData(stored);
    setHydrated(true);
  }, []);

  // Persist on every change after hydration.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be full or blocked. The app still works in memory.
    }
  }, [data, hydrated]);

  // Apply theme.
  useEffect(() => {
    if (!hydrated) return;
    const theme = data.settings.theme;
    applyTheme(theme);
    if (theme !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [data.settings.theme, hydrated]);

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    setData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }, []);

  const setSubjects = useCallback((subjects: StudentSubject[]) => {
    setData((prev) => ({ ...prev, profile: { ...prev.profile, subjects } }));
  }, []);

  const updateSettings = useCallback((patch: SettingsPatch) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        notifications: { ...prev.settings.notifications, ...(patch.notifications ?? {}) },
      },
    }));
  }, []);

  // ---------- Planner ----------

  const addTask = useCallback((input: NewTaskInput): StudyTask => {
    const task: StudyTask = {
      id: uid("task"),
      ...input,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, tasks: [...prev.tasks, task] }));
    return task;
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<StudyTask>) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== id) return t;
        const completed = !t.completed;
        return { ...t, completed, completedAt: completed ? new Date().toISOString() : undefined };
      }),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  }, []);

  const addSession = useCallback((input: NewSessionInput): StudySession => {
    const session: StudySession = { id: uid("ses"), ...input, createdAt: new Date().toISOString() };
    setData((prev) => ({ ...prev, sessions: [...prev.sessions, session] }));
    return session;
  }, []);

  // ---------- Practice ----------

  const saveAnswer = useCallback((questionId: string, answer: string, patch?: Partial<PracticeAttempt>) => {
    setData((prev) => {
      const now = new Date().toISOString();
      const existing = prev.attempts[questionId];
      const attempt: PracticeAttempt = {
        questionId,
        answer,
        status: existing?.status ?? "in-progress",
        savedForLater: existing?.savedForLater ?? false,
        selfScore: existing?.selfScore,
        selfChecked: existing?.selfChecked ?? false,
        aiFeedback: existing?.aiFeedback,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        ...patch,
      };
      return { ...prev, attempts: { ...prev.attempts, [questionId]: attempt } };
    });
  }, []);

  const toggleSaved = useCallback((questionId: string) => {
    setData((prev) => {
      const now = new Date().toISOString();
      const existing = prev.attempts[questionId];
      const attempt: PracticeAttempt = existing
        ? { ...existing, savedForLater: !existing.savedForLater, updatedAt: now }
        : {
            questionId,
            answer: "",
            status: "in-progress",
            savedForLater: true,
            selfChecked: false,
            createdAt: now,
            updatedAt: now,
          };
      return { ...prev, attempts: { ...prev.attempts, [questionId]: attempt } };
    });
  }, []);

  const completeAttempt = useCallback((questionId: string, selfScore: number, minutes = 15) => {
    setData((prev) => {
      const now = new Date().toISOString();
      const existing = prev.attempts[questionId];
      const question = getPracticeQuestion(questionId);
      const totalMarks = question?.marks ?? 0;
      const clampedScore = clamp(selfScore, 0, totalMarks || selfScore);
      const wasCompleted = existing?.status === "completed";
      const attempt: PracticeAttempt = {
        questionId,
        answer: existing?.answer ?? "",
        status: "completed",
        savedForLater: existing?.savedForLater ?? false,
        selfScore: clampedScore,
        selfChecked: true,
        aiFeedback: existing?.aiFeedback,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      const next: AppData = { ...prev, attempts: { ...prev.attempts, [questionId]: attempt } };
      if (question && totalMarks > 0) {
        const pct = Math.round((clampedScore / totalMarks) * 100);
        // Blend with the latest mastery so a single question does not swing the estimate.
        const latestForTopic = prev.progress
          .filter((r) => r.topicId === question.topicId && r.kind === "mastery")
          .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0];
        const blended = latestForTopic ? Math.round(latestForTopic.value * 0.6 + pct * 0.4) : pct;
        next.progress = [
          ...prev.progress,
          {
            id: uid("prog"),
            subjectId: question.subjectId,
            topicId: question.topicId,
            kind: "mastery",
            value: blended,
            recordedAt: now,
            source: "practice",
          },
        ];
        if (!wasCompleted) {
          next.sessions = [
            ...prev.sessions,
            {
              id: uid("ses"),
              subjectId: question.subjectId,
              topicId: question.topicId,
              tool: "practice",
              title: `Practice: ${question.subtopic}`,
              minutes,
              date: todayISO(),
              completed: true,
              source: "live",
              createdAt: now,
            },
          ];
        }
      }
      return next;
    });
  }, []);

  const setAiFeedback = useCallback((questionId: string, feedback: AiFeedback) => {
    setData((prev) => {
      const now = new Date().toISOString();
      const existing = prev.attempts[questionId];
      const attempt: PracticeAttempt = existing
        ? { ...existing, aiFeedback: feedback, updatedAt: now }
        : {
            questionId,
            answer: "",
            status: "in-progress",
            savedForLater: false,
            selfChecked: false,
            aiFeedback: feedback,
            createdAt: now,
            updatedAt: now,
          };
      return { ...prev, attempts: { ...prev.attempts, [questionId]: attempt } };
    });
  }, []);

  // ---------- Learning ----------

  const recordTopicOpen = useCallback((subjectId: string, topicId?: string) => {
    if (!topicId) return;
    setData((prev) => {
      const now = new Date().toISOString();
      const filtered = prev.recentTopics.filter((r) => r.topicId !== topicId);
      return {
        ...prev,
        recentTopics: [{ subjectId, topicId, openedAt: now }, ...filtered].slice(0, 8),
      };
    });
  }, []);

  const createConversation = useCallback(
    (input: { subjectId: string; topicId?: string; topicLabel?: string; title: string }): Conversation => {
      const now = new Date().toISOString();
      const conversation: Conversation = {
        id: uid("conv"),
        ...input,
        messages: [],
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) => ({
        ...prev,
        conversations: [conversation, ...prev.conversations],
        activeConversationId: conversation.id,
      }));
      return conversation;
    },
    [],
  );

  const appendMessage = useCallback((conversationId: string, message: ChatMessage) => {
    setData((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, message], updatedAt: new Date().toISOString() }
          : c,
      ),
    }));
  }, []);

  const setActiveConversation = useCallback((id: string | undefined) => {
    setData((prev) => ({ ...prev, activeConversationId: id }));
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      conversations: prev.conversations.filter((c) => c.id !== id),
      activeConversationId: prev.activeConversationId === id ? undefined : prev.activeConversationId,
    }));
  }, []);

  const saveMindMap = useCallback((map: MindMap) => {
    setData((prev) => {
      const exists = prev.mindmaps.some((m) => m.id === map.id);
      return {
        ...prev,
        mindmaps: exists ? prev.mindmaps.map((m) => (m.id === map.id ? map : m)) : [map, ...prev.mindmaps],
      };
    });
  }, []);

  const deleteMindMap = useCallback((id: string) => {
    setData((prev) => ({ ...prev, mindmaps: prev.mindmaps.filter((m) => m.id !== id) }));
  }, []);

  const saveQuiz = useCallback((quiz: Quiz) => {
    setData((prev) => {
      const exists = prev.quizzes.some((q) => q.id === quiz.id);
      return {
        ...prev,
        quizzes: exists ? prev.quizzes.map((q) => (q.id === quiz.id ? quiz : q)) : [quiz, ...prev.quizzes],
      };
    });
  }, []);

  const addMaterial = useCallback((input: Omit<LearningMaterial, "id" | "createdAt">): LearningMaterial => {
    const material: LearningMaterial = { id: uid("mat"), ...input, createdAt: new Date().toISOString() };
    setData((prev) => ({ ...prev, materials: [material, ...prev.materials] }));
    return material;
  }, []);

  const deleteMaterial = useCallback((id: string) => {
    setData((prev) => ({ ...prev, materials: prev.materials.filter((m) => m.id !== id) }));
  }, []);

  const addProgress = useCallback((input: Omit<ProgressRecord, "id" | "recordedAt"> & { recordedAt?: string }) => {
    const record: ProgressRecord = {
      id: uid("prog"),
      recordedAt: input.recordedAt ?? new Date().toISOString(),
      ...input,
    };
    setData((prev) => ({ ...prev, progress: [...prev.progress, record] }));
  }, []);

  const addGap = useCallback((input: Omit<KnowledgeGapRecord, "id" | "createdAt">) => {
    const record: KnowledgeGapRecord = { id: uid("gap"), ...input, createdAt: new Date().toISOString() };
    setData((prev) => ({ ...prev, gaps: [record, ...prev.gaps] }));
  }, []);

  const addReflection = useCallback((input: Omit<ReflectionEntry, "id" | "createdAt">) => {
    const entry: ReflectionEntry = { id: uid("refl"), ...input, createdAt: new Date().toISOString() };
    setData((prev) => ({ ...prev, reflections: [entry, ...prev.reflections] }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetAll = useCallback(() => {
    setData(createDemoData());
  }, []);

  const exportData = useCallback(() => JSON.stringify(data, null, 2), [data]);

  const importData = useCallback((raw: string): { ok: true } | { ok: false; message: string } => {
    try {
      const parsed = JSON.parse(raw) as Partial<AppData>;
      if (!parsed || typeof parsed !== "object" || !parsed.profile || !parsed.settings) {
        return { ok: false, message: "This file does not look like a Revisionary export." };
      }
      if (parsed.version !== DATA_VERSION) {
        return { ok: false, message: "This export uses a different data version." };
      }
      const base = createDemoData();
      setData({
        ...base,
        ...parsed,
        profile: { ...base.profile, ...parsed.profile },
        settings: {
          ...base.settings,
          ...parsed.settings,
          notifications: { ...base.settings.notifications, ...(parsed.settings.notifications ?? {}) },
        },
        version: DATA_VERSION,
      } as AppData);
      return { ok: true };
    } catch {
      return { ok: false, message: "The file is not valid JSON." };
    }
  }, []);

  const value = useMemo<AppDataContextValue>(
    () => ({
      data,
      hydrated,
      updateProfile,
      setSubjects,
      updateSettings,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addSession,
      saveAnswer,
      toggleSaved,
      completeAttempt,
      setAiFeedback,
      recordTopicOpen,
      createConversation,
      appendMessage,
      setActiveConversation,
      deleteConversation,
      saveMindMap,
      deleteMindMap,
      saveQuiz,
      addMaterial,
      deleteMaterial,
      addProgress,
      addGap,
      addReflection,
      markNotificationRead,
      markAllNotificationsRead,
      resetAll,
      exportData,
      importData,
    }),
    [
      data,
      hydrated,
      updateProfile,
      setSubjects,
      updateSettings,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addSession,
      saveAnswer,
      toggleSaved,
      completeAttempt,
      setAiFeedback,
      recordTopicOpen,
      createConversation,
      appendMessage,
      setActiveConversation,
      deleteConversation,
      saveMindMap,
      deleteMindMap,
      saveQuiz,
      addMaterial,
      deleteMaterial,
      addProgress,
      addGap,
      addReflection,
      markNotificationRead,
      markAllNotificationsRead,
      resetAll,
      exportData,
      importData,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used inside AppDataProvider");
  return ctx;
}
