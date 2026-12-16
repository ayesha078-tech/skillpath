import raw from "@/data/skillpath.json";

export type Module = { n: string; l: string[] };
export type Skill = { id: string; n: string; i: string; c: string; d: string; t: string; ds: string; p: Module[]; proj: string };
export type Combo = { id: string; n: string; s: string[]; f: string; ds: string };
export type Mission = { id: string; n: string; c: string; d: string; t: number; s: string[] };
export type ProjectInfo = { task?: string; steps?: string[]; answer?: string; explain?: string; code?: string; note?: string };
export type TaskStatus = "todo" | "doing" | "done";
export type Task = { id: string; t: string; s: TaskStatus };
/** ck = checklist steps completed, ip = steps in progress, ct = the learner's own tasks, url = link to the finished work. */
export type ProjectState = { on?: number; done?: string; n?: string; ck?: number[]; ip?: number[]; ct?: Task[]; url?: string };
export type Card = { id: string; skill: string; q: string; a: string; ok?: number; seen?: string };
export type Goal = { id: string; t: string; done?: string };
export type Lang = "ur" | "en";
export type Gender = "girl" | "boy";
export type Profile = { name: string; level: string; interests: string[]; goal: string; target: number; gender?: Gender };
export type Discovery = { interest: string; style: string; goal: string; level: string; time: string; updated: string };
export type State = {
  p: Profile | null;
  les: Record<string, string>;
  mis: Record<string, string>;
  pr: Record<string, ProjectState>;
  cb: Record<string, string>;
  bm: Record<string, number>;
  seen: Record<string, number>;
  days: Record<string, number>;
  th: string;
  ach?: Record<string, string>;
  discovery?: Discovery | null;
  notif?: Record<string, boolean>;
  /** Lesson notes and saved lessons, keyed like lessons (skill:module:lesson). */
  notes?: Record<string, string>;
  lbm?: Record<string, number>;
  cards?: Card[];
  goals?: Goal[];
  /** Lessons the learner wants to finish each week. */
  wg?: number;
  /** Claimed weekly challenges: "<week start>:<challenge id>" -> date claimed. */
  wk?: Record<string, string>;
  /** Preferred video language. */
  vl?: Lang;
};

const data = raw as unknown as {
  SK: Skill[]; CB: Combo[]; MS: Mission[]; TAG: Record<string, string>; SHORT: Record<string, string>; SP_PROJECTS: Record<string, ProjectInfo>;
};
export const SK = data.SK;
export const CB = data.CB;
export const MS = data.MS;
export const TAG = data.TAG;
export const SHORT = data.SHORT;
export const SP_PROJECTS = data.SP_PROJECTS;

export const KEY = "skillpath_v1";
export const today = () => new Date().toISOString().slice(0, 10);
export const defS = (): State => ({ p: null, les: {}, mis: {}, pr: {}, cb: {}, bm: {}, seen: {}, days: {}, th: "dark" });

export const sk = (id: string) => SK.find((s) => s.id === id);
export const lk = (s: string, m: number, l: number) => `${s}:${m}:${l}`;
export const allKeys = (s: Skill) => s.p.flatMap((m, mi) => m.l.map((_, li) => lk(s.id, mi, li)));
export const sp = (S: State, s: Skill) => {
  const a = allKeys(s);
  return a.length ? Math.round((a.filter((k) => S.les[k]).length / a.length) * 100) : 0;
};
export const cp = (S: State, c: Combo) =>
  Math.round(c.s.reduce((a, i) => { const x = sk(i); return a + (x ? sp(S, x) : 0); }, 0) / c.s.length);

export type Stats = { les: number; mis: number; pr: number; rm: number; cb: number; st: number; xp: number; hrs: number; learning: number; wk: number; tasks: number };
export function stat(S: State, now = new Date()): Stats {
  const les = Object.keys(S.les).length;
  const mis = Object.keys(S.mis).length;
  const pr = Object.values(S.pr).filter((p) => p.done).length;
  const rm = SK.filter((s) => sp(S, s) === 100).length;
  const cb = CB.filter((c) => cp(S, c) === 100).length;
  let st = 0;
  const d = new Date(now);
  if (!S.days[d.toISOString().slice(0, 10)]) d.setDate(d.getDate() - 1);
  while (S.days[d.toISOString().slice(0, 10)]) { st++; d.setDate(d.getDate() - 1); }
  const misMin = Object.keys(S.mis).reduce((a, k) => a + (MS.find((m) => m.id === k)?.t ?? 0), 0);
  const wk = Object.keys(S.wk ?? {}).length;
  const tasks = Object.values(S.pr).reduce((a, p) => a + (p.ck?.length ?? 0) + (p.ct ?? []).filter((t) => t.s === "done").length, 0);
  return {
    les, mis, pr, rm, cb, st, wk, tasks,
    xp: les * 10 + mis * 20 + pr * 50 + rm * 100 + cb * 150 + wk * WEEK_XP,
    hrs: Math.round((les * 20 + misMin) / 6) / 10,
    learning: SK.filter((s) => { const p = sp(S, s); return p > 0 && p < 100; }).length,
  };
}

export type Achievement = { n: string; i: string; ds: string; xp: number; test: (s: Stats, S: State) => boolean };
const CREATIVE = ["uiux", "gfx", "video", "photo", "content"];
const CODE = ["web", "py", "js", "app", "data"];
export const AC: Achievement[] = [
  { n: "First Step", i: "Sprout", ds: "Complete your first lesson", xp: 10, test: (s) => s.les >= 1 },
  { n: "Skill Explorer", i: "Compass", ds: "Explore five skills", xp: 25, test: (_s, S) => Object.keys(S.seen).length >= 5 },
  { n: "Consistency Champion", i: "Flame", ds: "3-day learning streak", xp: 50, test: (s) => s.st >= 3 },
  { n: "Mission Master", i: "Target", ds: "Complete ten missions", xp: 100, test: (s) => s.mis >= 10 },
  { n: "Project Builder", i: "Hammer", ds: "Complete a project", xp: 50, test: (s) => s.pr >= 1 },
  { n: "Creative Mind", i: "Palette", ds: "Complete a creative project", xp: 50, test: (_s, S) => Object.entries(S.pr).some(([k, v]) => !!v.done && CREATIVE.includes(k)) },
  { n: "Code Starter", i: "Code", ds: "Complete a programming project", xp: 50, test: (_s, S) => Object.entries(S.pr).some(([k, v]) => !!v.done && CODE.includes(k)) },
  { n: "Roadmap Finisher", i: "Flag", ds: "Complete a roadmap", xp: 100, test: (s) => s.rm >= 1 },
  { n: "SkillPath Legend", i: "Crown", ds: "Reach 1000 XP", xp: 200, test: (s) => s.xp >= 1000 },
  { n: "Week Warrior", i: "CalendarCheck", ds: "7-day learning streak", xp: 100, test: (s) => s.st >= 7 },
  { n: "Note Taker", i: "NotebookPen", ds: "Write notes on five lessons", xp: 25, test: (_s, S) => Object.values(S.notes ?? {}).filter((n) => n.trim()).length >= 5 },
  { n: "Flashcard Fan", i: "Layers", ds: "Create ten flashcards", xp: 25, test: (_s, S) => (S.cards ?? []).length >= 10 },
  { n: "Task Tackler", i: "ListChecks", ds: "Complete ten project tasks", xp: 50, test: (s) => s.tasks >= 10 },
  { n: "Challenge Champion", i: "Medal", ds: "Claim three weekly challenges", xp: 100, test: (s) => s.wk >= 3 },
];

/** Marks today active and returns names of newly unlocked achievements. */
export function touch(S: State): string[] {
  S.days[today()] = 1;
  const s = stat(S);
  S.ach = S.ach || {};
  const unlocked: string[] = [];
  for (const a of AC) {
    if (!S.ach[a.n] && a.test(s, S)) { S.ach[a.n] = today(); unlocked.push(a.n); }
  }
  return unlocked;
}

export const level = (xp: number) => Math.floor(xp / 100) + 1;
/** A YouTube search for a lesson, used when no direct video is listed for it. */
export const videoUrl = (skill: Skill, lesson: string, lang: Lang = "ur") =>
  "https://www.youtube.com/results?search_query=" + encodeURIComponent(`${skill.n} ${lesson} ${lang === "ur" ? "Urdu tutorial" : "tutorial"}`);

export const INTERESTS = ["Technology", "Creative & Design", "Digital & Business", "People & Communication", "Practical Life"];
export function skillRecommendations(d: Partial<Discovery> | null | undefined): Skill[] {
  const interest = d?.interest || "Technology", style = d?.style || "Building things";
  const map: Record<string, string[]> = {
    Technology: ["web", "py", "js", "data", "app"],
    "Creative & Design": ["uiux", "gfx", "video", "photo"],
    "Digital & Business": ["mkt", "content", "biz"],
    "People & Communication": ["speak", "comm", "think"],
    "Practical Life": ["fin", "prod"],
  };
  let ids = (map[interest] ?? map["Technology"] ?? []).slice();
  if (style === "Solving puzzles") ids = ["py", "data", "think", ...ids];
  if (style === "Designing experiences") ids = ["uiux", "gfx", "photo", ...ids];
  if (style === "Sharing ideas") ids = ["content", "speak", "mkt", ...ids];
  if (style === "Organising and planning") ids = ["prod", "biz", "fin", ...ids];
  return [...new Set(ids)].map(sk).filter((x): x is Skill => !!x).slice(0, 4);
}
export const QUESTIONS: { key: keyof Discovery; q: string; opts: string[] }[] = [
  { key: "interest", q: "What would you most enjoy exploring?", opts: INTERESTS },
  { key: "style", q: "Which activity sounds most interesting?", opts: ["Building things", "Solving puzzles", "Designing experiences", "Sharing ideas", "Organising and planning"] },
  { key: "goal", q: "What would you like to achieve first?", opts: ["Create projects", "Understand a new subject", "Express my creativity", "Prepare for future opportunities", "Become more organised"] },
  { key: "level", q: "How would you describe your experience?", opts: ["I'm completely new", "I've tried a little", "I already know some basics"] },
  { key: "time", q: "How much time can you usually set aside?", opts: ["10–15 minutes a day", "20–30 minutes a day", "45 minutes or more"] },
];

/** Skills the learner has started but not finished, most complete first. Empty until they begin one. */
export const inProgress = (S: State) =>
  SK.filter((k) => { const p = sp(S, k); return p > 0 && p < 100; }).sort((a, b) => sp(S, b) - sp(S, a));
/** A device with no saved profile shows the welcome screen first. */
export const needsWelcome = (S: State) => !S.p?.name?.trim();
export const newProfile = (name: string, interests: string[] = [], gender?: Gender): Profile =>
  ({ name: name.trim().slice(0, 40), level: "High school", interests, goal: "", target: 20, ...(gender ? { gender } : {}) });
/** Which character picture to show: the learner's own choice, the girl when nothing was chosen. */
export const heroKind = (p: Profile | null | undefined): Gender => (p?.gender === "boy" ? "boy" : "girl");
/** A new learner giving their name on the welcome screen gets a blank slate: any leftover progress on the device is dropped, only the theme stays. */
export const freshStart = (S: State, name: string, interests: string[] = [], gender?: Gender): State =>
  ({ ...defS(), th: S.th, p: newProfile(name, interests, gender) });


/* ---------- Levels ---------- */
export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export type Level = (typeof LEVELS)[number];
/** Every roadmap runs Beginner -> Intermediate -> Advanced: its stages are split into thirds in order. */
export const moduleLevel = (s: Skill, mi: number): Level =>
  LEVELS[Math.min(2, Math.floor((mi * 3) / Math.max(1, s.p.length)))] ?? "Beginner";

/* ---------- Activity by day and week ---------- */
export const iso = (d: Date) => d.toISOString().slice(0, 10);
/** The seven dates of the week containing `now`, Monday first. */
export function weekDays(now = new Date()): string[] {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return [...Array(7)].map((_, i) => { const x = new Date(d); x.setUTCDate(d.getUTCDate() + i); return iso(x); });
}
export const WEEK_XP = 30;
/** What the learner recorded on one day. Nothing is estimated: only dated records count. */
export function dayActivity(S: State, day: string) {
  const les = Object.values(S.les).filter((x) => x === day).length;
  const mis = Object.values(S.mis).filter((x) => x === day).length;
  const pr = Object.values(S.pr).filter((p) => p.done === day).length;
  const wk = Object.values(S.wk ?? {}).filter((x) => x === day).length;
  return { les, mis, pr, xp: les * 10 + mis * 20 + pr * 50 + wk * WEEK_XP };
}

/* ---------- Weekly challenges ---------- */
export type Challenge = { id: string; n: string; ds: string; goal: number; value: (S: State, days: string[]) => number };
const sumWeek = (S: State, days: string[], k: "les" | "mis" | "pr") => days.reduce((a, d) => a + dayActivity(S, d)[k], 0);
export const WEEKLY: Challenge[] = [
  { id: "les", n: "Lesson Sprint", ds: "Complete 5 lessons this week", goal: 5, value: (S, d) => sumWeek(S, d, "les") },
  { id: "mis", n: "Mission Run", ds: "Complete 3 daily missions this week", goal: 3, value: (S, d) => sumWeek(S, d, "mis") },
  { id: "days", n: "Steady Learner", ds: "Learn on 4 different days this week", goal: 4, value: (S, d) => d.filter((x) => S.days[x]).length },
  { id: "pr", n: "Builder", ds: "Finish 1 project this week", goal: 1, value: (S, d) => sumWeek(S, d, "pr") },
];
export const challengeKey = (days: string[], id: string) => `${days[0] ?? ""}:${id}`;

/* ---------- Project task board ---------- */
export type BoardTask = { key: string; t: string; s: TaskStatus; step?: number };
/** The project's built-in steps plus the learner's own tasks, each in To Do, In Progress or Completed. */
export function boardTasks(steps: string[], p: ProjectState): BoardTask[] {
  const built = steps.map((t, i): BoardTask => ({ key: `s${i}`, t, step: i, s: p.ck?.includes(i) ? "done" : p.ip?.includes(i) ? "doing" : "todo" }));
  return [...built, ...(p.ct ?? []).map((t): BoardTask => ({ key: t.id, t: t.t, s: t.s }))];
}
export const taskProgress = (tasks: BoardTask[]) =>
  tasks.length ? Math.round((tasks.filter((t) => t.s === "done").length / tasks.length) * 100) : 0;
