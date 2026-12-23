import type { Subject, Topic } from "@/types";

// IB Diploma Programme subject structure (demo catalogue).
export const SUBJECTS: Subject[] = [
  // Group 1 — Studies in language and literature
  {
    id: "eng-a-lit",
    name: "English A: Literature",
    shortName: "Eng A Lit",
    group: "Studies in language and literature",
    groupNumber: 1,
    color: "#9a3412",
    hasHLSL: true,
  },
  {
    id: "eng-a-langlit",
    name: "English A: Language & Literature",
    shortName: "Eng A LangLit",
    group: "Studies in language and literature",
    groupNumber: 1,
    color: "#b45309",
    hasHLSL: true,
  },
  // Group 2 — Language acquisition
  {
    id: "spa-b",
    name: "Spanish B",
    shortName: "Spanish B",
    group: "Language acquisition",
    groupNumber: 2,
    color: "#c2410c",
    hasHLSL: true,
  },
  {
    id: "fra-b",
    name: "French B",
    shortName: "French B",
    group: "Language acquisition",
    groupNumber: 2,
    color: "#1d4ed8",
    hasHLSL: true,
  },
  // Group 3 — Individuals and societies
  {
    id: "economics",
    name: "Economics",
    shortName: "Economics",
    group: "Individuals and societies",
    groupNumber: 3,
    color: "#0f766e",
    hasHLSL: true,
  },
  {
    id: "history",
    name: "History",
    shortName: "History",
    group: "Individuals and societies",
    groupNumber: 3,
    color: "#a16207",
    hasHLSL: true,
  },
  {
    id: "psychology",
    name: "Psychology",
    shortName: "Psychology",
    group: "Individuals and societies",
    groupNumber: 3,
    color: "#be4b6a",
    hasHLSL: true,
  },
  // Group 4 — Sciences
  {
    id: "biology",
    name: "Biology",
    shortName: "Biology",
    group: "Sciences",
    groupNumber: 4,
    color: "#2f855a",
    hasHLSL: true,
  },
  {
    id: "chemistry",
    name: "Chemistry",
    shortName: "Chemistry",
    group: "Sciences",
    groupNumber: 4,
    color: "#6d4aa3",
    hasHLSL: true,
  },
  {
    id: "physics",
    name: "Physics",
    shortName: "Physics",
    group: "Sciences",
    groupNumber: 4,
    color: "#2563eb",
    hasHLSL: true,
  },
  {
    id: "computer-science",
    name: "Computer Science",
    shortName: "Comp Sci",
    group: "Sciences",
    groupNumber: 4,
    color: "#475569",
    hasHLSL: true,
  },
  // Group 5 — Mathematics
  {
    id: "math-aa",
    name: "Mathematics: Analysis and Approaches",
    shortName: "Math AA",
    group: "Mathematics",
    groupNumber: 5,
    color: "#4338ca",
    hasHLSL: true,
  },
  {
    id: "math-ai",
    name: "Mathematics: Applications and Interpretation",
    shortName: "Math AI",
    group: "Mathematics",
    groupNumber: 5,
    color: "#0369a1",
    hasHLSL: true,
  },
  // Group 6 — The arts
  {
    id: "visual-arts",
    name: "Visual Arts",
    shortName: "Visual Arts",
    group: "The arts",
    groupNumber: 6,
    color: "#a21caf",
    hasHLSL: true,
  },
  // Core
  {
    id: "tok",
    name: "Theory of Knowledge",
    shortName: "TOK",
    group: "Core",
    groupNumber: 0,
    color: "#57534e",
    hasHLSL: false,
  },
];

export const SUBJECT_GROUPS: { number: number; name: string; description: string }[] = [
  { number: 1, name: "Studies in language and literature", description: "Language A subjects" },
  { number: 2, name: "Language acquisition", description: "Language B and ab initio" },
  { number: 3, name: "Individuals and societies", description: "Humanities and social sciences" },
  { number: 4, name: "Sciences", description: "Experimental sciences and computer science" },
  { number: 5, name: "Mathematics", description: "Analysis and Approaches, Applications and Interpretation" },
  { number: 6, name: "The arts", description: "Arts subjects" },
  { number: 0, name: "Core", description: "Theory of Knowledge" },
];

export const TOPICS: Topic[] = [
  // Biology
  { id: "bio-1", subjectId: "biology", code: "Topic 1", title: "Cell biology", subtopics: ["Ultrastructure of cells", "Membrane structure and transport", "Cell division"] },
  { id: "bio-2", subjectId: "biology", code: "Topic 2", title: "Molecular biology", subtopics: ["Molecules to metabolism", "Enzymes", "DNA structure", "Transcription and translation"] },
  { id: "bio-3", subjectId: "biology", code: "Topic 3", title: "Genetics", subtopics: ["Genes and alleles", "Inheritance", "Genetic modification"] },
  { id: "bio-4", subjectId: "biology", code: "Topic 4", title: "Ecology", subtopics: ["Species and communities", "Energy flow", "Carbon cycling"] },
  { id: "bio-5", subjectId: "biology", code: "Topic 6", title: "Human physiology", subtopics: ["Digestion", "Gas exchange", "Hormones", "Neurons and synapses"] },
  { id: "bio-6", subjectId: "biology", code: "Topic 8", title: "Metabolism and photosynthesis", subtopics: ["Respiration", "Photosynthesis", "Metabolic pathways"] },
  // Chemistry
  { id: "chem-1", subjectId: "chemistry", code: "Structure 1–2", title: "Structure and bonding", subtopics: ["Ionic bonding", "Covalent bonding", "Intermolecular forces"] },
  { id: "chem-2", subjectId: "chemistry", code: "Reactivity 1–2", title: "Energetics and kinetics", subtopics: ["Enthalpy changes", "Rates of reaction", "Collision theory"] },
  { id: "chem-3", subjectId: "chemistry", code: "Organic", title: "Organic chemistry", subtopics: ["Alkanes and alkenes", "Functional groups", "Reaction pathways"] },
  { id: "chem-4", subjectId: "chemistry", code: "Acids & redox", title: "Acids, bases and redox", subtopics: ["Acid-base equilibria", "pH calculations", "Redox processes", "Electrochemical cells"] },
  // Physics
  { id: "phys-1", subjectId: "physics", code: "Theme A", title: "Mechanics", subtopics: ["Kinematics", "Forces and momentum", "Work and energy"] },
  { id: "phys-2", subjectId: "physics", code: "Theme B", title: "Thermal physics", subtopics: ["Thermal concepts", "Greenhouse effect"] },
  { id: "phys-3", subjectId: "physics", code: "Theme C", title: "Waves", subtopics: ["Simple harmonic motion", "Wave phenomena", "Interference"] },
  { id: "phys-4", subjectId: "physics", code: "Theme D", title: "Fields and electricity", subtopics: ["Electric fields", "Magnetic fields", "Electromagnetic induction"] },
  // Mathematics AA
  { id: "mtaa-1", subjectId: "math-aa", code: "Topic 1", title: "Number and algebra", subtopics: ["Sequences and series", "Exponents and logarithms", "Complex numbers"] },
  { id: "mtaa-2", subjectId: "math-aa", code: "Topic 2", title: "Functions", subtopics: ["Quadratic functions", "Transformations", "Rational functions"] },
  { id: "mtaa-3", subjectId: "math-aa", code: "Topic 5", title: "Calculus", subtopics: ["Differentiation", "Integration", "Differential equations"] },
  { id: "mtaa-4", subjectId: "math-aa", code: "Topic 4", title: "Statistics and probability", subtopics: ["Probability", "Distributions", "Hypothesis testing"] },
  // Mathematics AI
  { id: "mtai-1", subjectId: "math-ai", code: "Topic 1", title: "Number and algebra", subtopics: ["Approximation and error", "Financial modelling", "Matrices"] },
  { id: "mtai-2", subjectId: "math-ai", code: "Topic 2", title: "Functions and modelling", subtopics: ["Modelling relationships", "Exponential models"] },
  { id: "mtai-3", subjectId: "math-ai", code: "Topic 5", title: "Calculus", subtopics: ["Introduction to differential calculus", "Optimisation"] },
  { id: "mtai-4", subjectId: "math-ai", code: "Topic 4", title: "Statistics", subtopics: ["Bivariate data", "Normal distribution", "Chi-squared tests"] },
  // Economics
  { id: "econ-1", subjectId: "economics", code: "Unit 1–2", title: "Microeconomics", subtopics: ["Demand and supply", "Elasticity", "Market failure", "Government intervention"] },
  { id: "econ-2", subjectId: "economics", code: "Unit 3", title: "Macroeconomics", subtopics: ["Aggregate demand and supply", "Inflation", "Unemployment", "Fiscal policy"] },
  { id: "econ-3", subjectId: "economics", code: "Unit 4", title: "The global economy", subtopics: ["International trade", "Exchange rates", "Development economics"] },
  // History
  { id: "hist-1", subjectId: "history", code: "Paper 2", title: "Authoritarian states", subtopics: ["Rise to power", "Consolidation of power", "Domestic policies"] },
  { id: "hist-2", subjectId: "history", code: "Paper 2", title: "The Cold War", subtopics: ["Origins of the Cold War", "Cold War crises", "The end of the Cold War"] },
  { id: "hist-3", subjectId: "history", code: "Paper 2", title: "Rights and protest", subtopics: ["Civil rights movements", "Apartheid", "Protest movements"] },
  // Psychology
  { id: "psych-1", subjectId: "psychology", code: "Biological", title: "The biological approach", subtopics: ["The brain and behaviour", "Neurotransmitters", "Hormones and pheromones"] },
  { id: "psych-2", subjectId: "psychology", code: "Cognitive", title: "The cognitive approach", subtopics: ["Models of memory", "Cognitive biases", "Cognitive processing"] },
  { id: "psych-3", subjectId: "psychology", code: "Sociocultural", title: "The sociocultural approach", subtopics: ["Social identity", "Conformity", "Cultural dimensions"] },
  // English A: Literature
  { id: "engl-1", subjectId: "eng-a-lit", code: "Area 1", title: "Readers, writers and texts", subtopics: ["Meaning and interpretation", "Context and perspective"] },
  { id: "engl-2", subjectId: "eng-a-lit", code: "Area 2", title: "Time and space", subtopics: ["Textual analysis", "Comparative study"] },
  { id: "engl-3", subjectId: "eng-a-lit", code: "Area 3", title: "Intertextuality", subtopics: ["Connections across texts", "Genre conventions"] },
  // English A: Language & Literature
  { id: "engll-1", subjectId: "eng-a-langlit", code: "Area 1", title: "Texts and contexts", subtopics: ["Textual analysis", "Media texts"] },
  // Spanish B
  { id: "spab-1", subjectId: "spa-b", code: "Theme 1", title: "Identities", subtopics: ["Personal attributes", "Health and wellbeing"] },
  { id: "spab-2", subjectId: "spa-b", code: "Theme 2", title: "Experiences", subtopics: ["Leisure", "Holidays and travel"] },
  // French B
  { id: "frab-1", subjectId: "fra-b", code: "Thème 1", title: "Identités", subtopics: ["Attributs personnels", "Santé et bien-être"] },
  { id: "frab-2", subjectId: "fra-b", code: "Thème 2", title: "Expériences", subtopics: ["Loisirs", "Voyages"] },
  // Computer Science
  { id: "cs-1", subjectId: "computer-science", code: "Topic 1", title: "Computational thinking", subtopics: ["Algorithms", "Decomposition", "Flowcharts"] },
  { id: "cs-2", subjectId: "computer-science", code: "Topic 2", title: "Data structures", subtopics: ["Arrays", "Stacks and queues", "Trees"] },
  { id: "cs-3", subjectId: "computer-science", code: "Topic 3", title: "Networks", subtopics: ["Network architecture", "Protocols", "Security"] },
  // Visual Arts
  { id: "art-1", subjectId: "visual-arts", code: "Core", title: "Formal elements", subtopics: ["Composition", "Colour theory"] },
  { id: "art-2", subjectId: "visual-arts", code: "Comparative", title: "Comparative study", subtopics: ["Cultural context", "Formal analysis"] },
  // TOK
  { id: "tok-1", subjectId: "tok", code: "Core theme", title: "Knowledge and the knower", subtopics: ["Personal knowledge", "Knowledge questions"] },
  { id: "tok-2", subjectId: "tok", code: "Optional theme", title: "Areas of knowledge", subtopics: ["Mathematics", "Natural sciences", "History"] },
];

export function getSubject(id: string | undefined | null): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id);
}

export function getSubjectName(id: string | undefined | null): string {
  return getSubject(id)?.name ?? "Unknown subject";
}

export function getTopic(id: string | undefined | null): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}

export function getTopicsBySubject(subjectId: string | undefined | null): Topic[] {
  return TOPICS.filter((t) => t.subjectId === subjectId);
}

export function getTopicTitle(id: string | undefined | null): string {
  const topic = getTopic(id);
  if (!topic) return "General";
  return topic.code ? `${topic.code} · ${topic.title}` : topic.title;
}

export function getSubjectColor(subjectId: string | undefined | null): string {
  return getSubject(subjectId)?.color ?? "#0e6b5b";
}
