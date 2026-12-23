import type {
  AppData,
  AppNotification,
  Conversation,
  LearningMaterial,
  MindMap,
  PracticeAttempt,
  ProgressRecord,
  Quiz,
  ReflectionEntry,
  StudySession,
  StudyTask,
} from "@/types";
import { addDays, toISODate } from "@/lib/utils";

export const DATA_VERSION = 1;

/** Fixed reference date for demo data creation (relative to the day of first load). */
export function createDemoData(): AppData {
  const today = new Date();
  const day = (offset: number) => toISODate(addDays(today, offset));
  const at = (offsetDays: number, hour = 18, minute = 0) => {
    const d = addDays(today, offsetDays);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  const subjectLevels = new Map<string, "HL" | "SL" | "Core">([
    ["biology", "HL"],
    ["chemistry", "HL"],
    ["economics", "HL"],
    ["math-aa", "SL"],
    ["eng-a-lit", "SL"],
    ["spa-b", "SL"],
    ["tok", "Core"],
  ]);

  const profile: AppData["profile"] = {
    name: "Alex Morgan",
    academicLevel: "DP2",
    school: "Northbridge Academy",
    examSession: "May 2027",
    targetScore: 40,
    subjects: Array.from(subjectLevels.entries()).map(([subjectId, level]) => ({ subjectId, level })),
  };

  // ---------------- Tasks ----------------
  const tasks: StudyTask[] = [
    {
      id: "task-1",
      title: "Review membrane transport",
      subjectId: "biology",
      topicId: "bio-1",
      deadline: day(0),
      priority: "high",
      durationMins: 45,
      completed: false,
      notes: "Focus on osmosis and active transport. Then try bio-q2 again.",
      createdAt: at(-2, 9),
    },
    {
      id: "task-2",
      title: "Calculus practice set",
      subjectId: "math-aa",
      topicId: "mtaa-3",
      deadline: day(0),
      priority: "medium",
      durationMins: 50,
      completed: true,
      createdAt: at(-2, 9, 5),
      completedAt: at(0, 9, 30),
    },
    {
      id: "task-3",
      title: "Draft Economics IA commentary outline",
      subjectId: "economics",
      topicId: "econ-2",
      deadline: day(1),
      priority: "high",
      durationMins: 50,
      completed: false,
      notes: "Pick one article and define the key concept before writing.",
      createdAt: at(-3, 16),
    },
    {
      id: "task-4",
      title: "Memorise organic reaction pathways",
      subjectId: "chemistry",
      topicId: "chem-3",
      deadline: day(2),
      priority: "medium",
      durationMins: 40,
      completed: false,
      createdAt: at(-2, 10),
    },
    {
      id: "task-5",
      title: "Make a mind map for market failure",
      subjectId: "economics",
      topicId: "econ-1",
      deadline: day(3),
      priority: "low",
      durationMins: 30,
      completed: false,
      createdAt: at(-1, 11),
    },
    {
      id: "task-6",
      title: "Practice data-response questions",
      subjectId: "economics",
      topicId: "econ-1",
      deadline: day(4),
      priority: "medium",
      durationMins: 45,
      completed: false,
      createdAt: at(-1, 12),
    },
    {
      id: "task-7",
      title: "Revise enzyme kinetics",
      subjectId: "biology",
      topicId: "bio-2",
      deadline: day(5),
      priority: "medium",
      durationMins: 35,
      completed: false,
      createdAt: at(-1, 13),
    },
    {
      id: "task-8",
      title: "Annotate English A extract",
      subjectId: "eng-a-lit",
      topicId: "engl-1",
      deadline: day(6),
      priority: "low",
      durationMins: 30,
      completed: false,
      createdAt: at(-1, 14),
    },
    {
      id: "task-9",
      title: "Review organic chemistry mechanisms",
      subjectId: "chemistry",
      topicId: "chem-3",
      deadline: day(-1),
      priority: "high",
      durationMins: 45,
      completed: false,
      notes: "This was due yesterday. Move it or split it into two shorter sessions.",
      createdAt: at(-4, 9),
    },
  ];

  // ---------------- Study sessions ----------------
  const mkSession = (
    id: string,
    subjectId: string,
    topicId: string | undefined,
    tool: StudySession["tool"],
    title: string,
    minutes: number,
    offset: number,
    completed = true,
    source: StudySession["source"] = "demo",
  ): StudySession => ({
    id,
    subjectId,
    topicId,
    tool,
    title,
    minutes,
    date: day(offset),
    completed,
    source,
    createdAt: at(offset, 17),
  });

  const sessions: StudySession[] = [
    mkSession("ses-today-plan", "biology", "bio-1", "review", "Review membrane transport", 45, 0, false, "planned"),
    mkSession("ses-today-done", "math-aa", "mtaa-3", "practice", "Calculus practice set", 50, 0),
    mkSession("ses-1", "biology", "bio-1", "learn", "Membrane transport notes", 45, -1),
    mkSession("ses-2", "chemistry", "chem-3", "review", "Organic functional groups", 30, -1),
    mkSession("ses-3", "economics", "econ-2", "learn", "Fiscal policy explainer", 40, -2),
    mkSession("ses-4", "math-aa", "mtaa-3", "practice", "Differentiation questions", 35, -3),
    mkSession("ses-5", "eng-a-lit", "engl-1", "review", "Extract annotation", 25, -3),
    mkSession("ses-6", "chemistry", "chem-2", "practice", "Enthalpy definitions drill", 30, -4),
    mkSession("ses-7", "biology", "bio-2", "learn", "Enzymes walkthrough", 50, -5),
    mkSession("ses-8", "economics", "econ-1", "practice", "Elasticity questions", 35, -6),
    mkSession("ses-9", "math-aa", "mtaa-2", "review", "Function transformations", 30, -7),
    mkSession("ses-10", "chemistry", "chem-1", "learn", "Intermolecular forces", 45, -8),
    mkSession("ses-11", "biology", "bio-3", "practice", "Genetics problem set", 40, -10),
    mkSession("ses-12", "eng-a-lit", "engl-2", "learn", "Comparative study notes", 30, -11),
  ];

  // ---------------- Progress (topic mastery records) ----------------
  let progSeq = 0;
  const mkMastery = (topicId: string, subjectId: string, value: number, offset: number, source: ProgressRecord["source"] = "demo"): ProgressRecord => ({
    id: `prog-${++progSeq}`,
    subjectId,
    topicId,
    kind: "mastery",
    value,
    recordedAt: at(offset, 16),
    source,
  });

  const progress: ProgressRecord[] = [
    mkMastery("bio-1", "biology", 62, -14),
    mkMastery("bio-1", "biology", 74, -6),
    mkMastery("bio-1", "biology", 81, -2),
    mkMastery("bio-2", "biology", 64, -3),
    mkMastery("bio-3", "biology", 48, -4),
    mkMastery("bio-4", "biology", 35, -5),
    mkMastery("bio-6", "biology", 40, -6),
    mkMastery("chem-1", "chemistry", 68, -4),
    mkMastery("chem-2", "chemistry", 52, -3),
    mkMastery("chem-3", "chemistry", 31, -12),
    mkMastery("chem-3", "chemistry", 44, -1),
    mkMastery("chem-4", "chemistry", 38, -2),
    mkMastery("econ-1", "economics", 58, -3),
    mkMastery("econ-2", "economics", 66, -2),
    mkMastery("econ-3", "economics", 42, -5),
    mkMastery("mtaa-1", "math-aa", 74, -7),
    mkMastery("mtaa-2", "math-aa", 70, -6),
    mkMastery("mtaa-3", "math-aa", 50, -12),
    mkMastery("mtaa-3", "math-aa", 64, -1),
    mkMastery("mtaa-4", "math-aa", 46, -4),
    mkMastery("engl-1", "eng-a-lit", 78, -5),
    mkMastery("engl-2", "eng-a-lit", 65, -6),
    mkMastery("engl-3", "eng-a-lit", 60, -8),
    mkMastery("spab-1", "spa-b", 70, -7),
    mkMastery("spab-2", "spa-b", 64, -6),
    mkMastery("tok-1", "tok", 60, -9),
    mkMastery("tok-2", "tok", 55, -8),
  ];

  // ---------------- Practice attempts ----------------
  const attempts: Record<string, PracticeAttempt> = {
    "bio-q2": {
      questionId: "bio-q2",
      answer:
        "The membrane is a phospholipid bilayer. The heads face outwards and the tails face inwards. Proteins are embedded in the bilayer. Cholesterol is also found between the phospholipids and helps to control fluidity.",
      status: "completed",
      savedForLater: false,
      selfScore: 2,
      selfChecked: true,
      createdAt: at(-2, 19),
      updatedAt: at(-1, 18),
    },
    "math-q1": {
      questionId: "math-q1",
      answer: "dy/dx = 3x² − 2. At x = 1 the gradient is 1. The point is (1, 0). So y = x − 1.",
      status: "completed",
      savedForLater: false,
      selfScore: 3,
      selfChecked: true,
      createdAt: at(-3, 18),
      updatedAt: at(-2, 18),
    },
    "econ-q2": {
      questionId: "econ-q2",
      answer:
        "Expansionary fiscal policy means the government increases its spending or cuts taxes. This raises aggregate demand, so firms produce more and hire more workers. Lower income tax increases consumption. The multiplier effect means the final rise in national income is bigger than the first change in spending.",
      status: "completed",
      savedForLater: false,
      selfScore: 4,
      selfChecked: true,
      createdAt: at(-5, 17),
      updatedAt: at(-4, 17),
    },
    "phys-q1": {
      questionId: "phys-q1",
      answer: "",
      status: "in-progress",
      savedForLater: true,
      selfChecked: false,
      createdAt: at(-1, 20),
      updatedAt: at(-1, 20),
    },
  };

  // ---------------- Mind maps ----------------
  const mindmaps: MindMap[] = [
    {
      id: "map-membrane",
      title: "Membrane transport",
      subjectId: "biology",
      topicId: "bio-1",
      source: "demo",
      createdAt: at(-3, 15),
      updatedAt: at(-1, 15),
      root: {
        id: "mm-root-1",
        label: "Membrane transport",
        note: "How substances cross the cell membrane. The membrane is selectively permeable.",
        children: [
          {
            id: "mm-1-1",
            label: "Passive transport",
            note: "Movement down a concentration gradient. No energy from ATP is needed.",
            children: [
              { id: "mm-1-1-1", label: "Simple diffusion", note: "Small, non-polar molecules (O₂, CO₂) pass directly through the bilayer.", children: [] },
              { id: "mm-1-1-2", label: "Facilitated diffusion", note: "Ions and polar molecules cross through channel or carrier proteins.", children: [] },
              { id: "mm-1-1-3", label: "Osmosis", note: "Diffusion of water across a partially permeable membrane.", children: [] },
            ],
          },
          {
            id: "mm-1-2",
            label: "Active transport",
            note: "Movement against a concentration gradient. Requires energy from ATP.",
            children: [
              { id: "mm-1-2-1", label: "Protein pumps", note: "Carrier proteins such as the sodium–potassium pump move ions against the gradient.", children: [] },
              { id: "mm-1-2-2", label: "Vesicle transport", note: "Endocytosis and exocytosis move large particles in vesicles.", children: [] },
            ],
          },
          {
            id: "mm-1-3",
            label: "Membrane structure",
            note: "The fluid mosaic model describes the arrangement of the membrane.",
            children: [
              { id: "mm-1-3-1", label: "Phospholipid bilayer", note: "Hydrophilic heads face outwards; hydrophobic tails face inwards.", children: [] },
              { id: "mm-1-3-2", label: "Membrane proteins", note: "Integral and peripheral proteins have transport, receptor and structural roles.", children: [] },
              { id: "mm-1-3-3", label: "Cholesterol", note: "Controls membrane fluidity and permeability.", children: [] },
            ],
          },
        ],
      },
    },
    {
      id: "map-market-failure",
      title: "Market failure",
      subjectId: "economics",
      topicId: "econ-1",
      source: "demo",
      createdAt: at(-4, 14),
      updatedAt: at(-4, 14),
      root: {
        id: "mm-root-2",
        label: "Market failure",
        note: "When the free market does not allocate resources efficiently.",
        children: [
          {
            id: "mm-2-1",
            label: "Externalities",
            note: "Costs or benefits that affect third parties outside the market transaction.",
            children: [
              { id: "mm-2-1-1", label: "Negative externalities", note: "e.g. pollution from production. Social cost is greater than private cost, so the good is overproduced.", children: [] },
              { id: "mm-2-1-2", label: "Positive externalities", note: "e.g. education or vaccination. Social benefit is greater than private benefit, so the good is underprovided.", children: [] },
            ],
          },
          {
            id: "mm-2-2",
            label: "Public goods",
            note: "Goods that the market may not provide at all.",
            children: [
              { id: "mm-2-2-1", label: "Non-excludable", note: "No one can be prevented from using the good.", children: [] },
              { id: "mm-2-2-2", label: "Non-rivalrous", note: "One person's use does not reduce another person's use.", children: [] },
            ],
          },
          {
            id: "mm-2-3",
            label: "Government responses",
            note: "Policies that aim to correct market failure.",
            children: [
              { id: "mm-2-3-1", label: "Indirect taxes", note: "Raise private cost to match social cost for negative externalities.", children: [] },
              { id: "mm-2-3-2", label: "Subsidies", note: "Lower price and raise output for goods with positive externalities.", children: [] },
              { id: "mm-2-3-3", label: "Regulation", note: "Rules and limits that directly control harmful behaviour.", children: [] },
            ],
          },
        ],
      },
    },
  ];

  // ---------------- Quizzes ----------------
  const quizzes: Quiz[] = [
    {
      id: "quiz-demo-1",
      title: "Cell membrane quick check",
      subjectId: "biology",
      topicId: "bio-1",
      difficulty: "easy",
      format: "mixed",
      questionCount: 3,
      source: "demo-bank",
      createdAt: at(-3, 16),
      completedAt: at(-3, 16, 20),
      answers: {
        "seed-q-1": "1",
        "seed-q-2": "It is a phospholipid bilayer with proteins embedded in it.",
        "seed-q-3": "It makes the membrane solid.",
      },
      shortAnswerMarks: { "seed-q-2": true, "seed-q-3": false },
      score: { correct: 2, total: 3 },
      questions: [
        {
          id: "seed-q-1",
          type: "multiple-choice",
          prompt: "Which process moves water across a selectively permeable membrane?",
          options: ["Active transport", "Osmosis", "Phagocytosis", "Endocytosis"],
          correctIndex: 1,
          explanation: "Osmosis is the diffusion of water across a partially permeable membrane.",
        },
        {
          id: "seed-q-2",
          type: "short-answer",
          prompt: "State two features of the fluid mosaic model of the cell membrane.",
          modelAnswer: "A phospholipid bilayer with hydrophilic heads facing outwards, and proteins embedded in the bilayer.",
        },
        {
          id: "seed-q-3",
          type: "short-answer",
          prompt: "State the role of cholesterol in the cell membrane.",
          modelAnswer: "Cholesterol controls membrane fluidity and reduces permeability to some solutes.",
        },
      ],
    },
  ];

  // ---------------- Materials ----------------
  const materials: LearningMaterial[] = [
    {
      id: "mat-demo-1",
      title: "Cell membrane transport — class notes",
      subjectId: "biology",
      topicId: "bio-1",
      kind: "notes",
      source: "student",
      createdAt: at(-3, 17),
      content:
        "The cell membrane is a phospholipid bilayer with proteins embedded in it.\n\nPassive transport: diffusion, facilitated diffusion and osmosis. No ATP is used.\nActive transport: protein pumps and vesicle transport. ATP is required.\n\nThe fluid mosaic model: phospholipids, proteins, cholesterol and glycoproteins form a fluid membrane.",
    },
  ];

  // ---------------- Notifications ----------------
  const notifications: AppNotification[] = [
    {
      id: "notif-1",
      title: "Organic chemistry task is overdue",
      body: "“Review organic chemistry mechanisms” was due yesterday.",
      kind: "deadline",
      createdAt: at(-1, 8),
      read: false,
      href: "/plan",
    },
    {
      id: "notif-2",
      title: "Deadline tomorrow: Economics IA outline",
      body: "“Draft Economics IA commentary outline” is due tomorrow.",
      kind: "deadline",
      createdAt: at(0, 8, 30),
      read: false,
      href: "/plan",
    },
    {
      id: "notif-3",
      title: "Tip: reveal mark schemes after you answer",
      body: "Try a practice question first, then compare your answer with the mark scheme.",
      kind: "system",
      createdAt: at(-2, 10),
      read: true,
      href: "/practice",
    },
  ];

  // ---------------- Reflections ----------------
  const reflections: ReflectionEntry[] = [
    {
      id: "refl-demo-1",
      prepared: 3,
      workload: 4,
      prioritySubjectId: "chemistry",
      note: "I feel behind on organic chemistry, but biology is going well.",
      createdAt: at(-3, 20),
    },
  ];

  const conversations: Conversation[] = [];

  return {
    version: DATA_VERSION,
    profile,
    tasks,
    sessions,
    attempts,
    conversations,
    mindmaps,
    quizzes,
    materials,
    progress,
    gaps: [],
    reflections,
    notifications,
    settings: {
      theme: "light",
      dailyGoalMins: 90,
      preferredSessionMins: 45,
      notifications: { deadlines: true, studyReminders: true, weeklySummary: true },
    },
    recentTopics: [
      { subjectId: "biology", topicId: "bio-1", openedAt: at(-1, 18) },
      { subjectId: "math-aa", topicId: "mtaa-3", openedAt: at(-2, 17) },
      { subjectId: "economics", topicId: "econ-1", openedAt: at(-3, 16) },
    ],
    activeConversationId: undefined,
  };
}
