import { toast } from "sonner";
import { update } from "./store";
import { WEEKLY, WEEK_XP, challengeKey, sk, sp, today, weekDays, type Lang, type TaskStatus } from "./skillpath";

export function toggleLesson(key: string, on: boolean) {
  update((S) => {
    if (on && !S.les[key]) { S.les[key] = today(); toast("+10 XP · lesson complete"); }
    else if (!on) delete S.les[key];
    const s = sk(key.split(":")[0] ?? "");
    if (on && s && sp(S, s) === 100) toast.success("Roadmap complete! +100 XP");
  });
}
export const toggleSave = (id: string) => update((S) => { if (S.bm[id]) delete S.bm[id]; else S.bm[id] = 1; }, false);
export const markSeen = (id: string) => update((S) => { S.seen[id] = 1; });
export function completeMission(id: string) {
  update((S) => { if (S.mis[id]) return; S.mis[id] = today(); toast("+20 XP · mission complete"); });
}
export const startProject = (id: string) => update((S) => { S.pr[id] = { ...(S.pr[id] ?? {}), on: 1 }; });
export function finishProject(id: string) {
  update((S) => { S.pr[id] = { ...(S.pr[id] ?? {}), on: 1, done: today() }; toast("+50 XP · project complete"); });
}
export const saveNote = (id: string, n: string) => update((S) => { S.pr[id] = { ...(S.pr[id] ?? {}), n }; }, false);
export const startJourney = (id: string) => { update((S) => { S.cb[id] = today(); }); toast("Journey started"); };
export const toggleStep = (id: string, i: number) => update((S) => {
  const p = { ...(S.pr[id] ?? {}) }; const ck = new Set(p.ck ?? []);
  if (ck.has(i)) ck.delete(i); else ck.add(i);
  p.ck = [...ck]; S.pr[id] = p;
}, false);

/* ---------- Learning center: saved lessons, notes, flashcards ---------- */
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
export const toggleLessonSave = (key: string) => update((S) => {
  const b = { ...(S.lbm ?? {}) };
  if (b[key]) delete b[key]; else b[key] = 1;
  S.lbm = b;
}, false);
export const saveLessonNote = (key: string, text: string) => update((S) => {
  const n = { ...(S.notes ?? {}) };
  if (text.trim()) n[key] = text.trim().slice(0, 2000); else delete n[key];
  S.notes = n;
});
export const setVideoLang = (l: Lang) => update((S) => { S.vl = l; }, false);
export function addCard(skill: string, q: string, a: string) {
  if (!q.trim() || !a.trim()) return false;
  update((S) => { S.cards = [...(S.cards ?? []), { id: newId(), skill, q: q.trim().slice(0, 300), a: a.trim().slice(0, 1000) }]; });
  toast.success("Flashcard added");
  return true;
}
export const removeCard = (id: string) => update((S) => { S.cards = (S.cards ?? []).filter((c) => c.id !== id); }, false);
/** Record one review: "Got it" raises the card's score, "Again" resets it. */
export const reviewCard = (id: string, known: boolean) => update((S) => {
  S.cards = (S.cards ?? []).map((c) => (c.id === id ? { ...c, ok: known ? (c.ok ?? 0) + 1 : 0, seen: today() } : c));
});

/* ---------- Project Lab: task board ---------- */
export const moveStep = (id: string, i: number, s: TaskStatus) => update((S) => {
  const p = { ...(S.pr[id] ?? {}) };
  const ck = new Set(p.ck ?? []), ip = new Set(p.ip ?? []);
  ck.delete(i); ip.delete(i);
  if (s === "done") ck.add(i);
  if (s === "doing") ip.add(i);
  S.pr[id] = { ...p, ck: [...ck], ip: [...ip], ...(s !== "todo" ? { on: 1 } : {}) };
}, false);
export function addTask(id: string, t: string) {
  if (!t.trim()) return;
  update((S) => { const p = S.pr[id] ?? {}; S.pr[id] = { ...p, ct: [...(p.ct ?? []), { id: newId(), t: t.trim().slice(0, 140), s: "todo" }] }; }, false);
}
export const moveTask = (id: string, taskId: string, s: TaskStatus) => update((S) => {
  const p = S.pr[id] ?? {};
  S.pr[id] = { ...p, ct: (p.ct ?? []).map((t) => (t.id === taskId ? { ...t, s } : t)), ...(s !== "todo" ? { on: 1 } : {}) };
}, false);
export const removeTask = (id: string, taskId: string) => update((S) => {
  const p = S.pr[id] ?? {};
  S.pr[id] = { ...p, ct: (p.ct ?? []).filter((t) => t.id !== taskId) };
}, false);
export const saveProjectUrl = (id: string, url: string) => update((S) => {
  const { url: _old, ...p } = S.pr[id] ?? {};
  S.pr[id] = url.trim() ? { ...p, url: url.trim().slice(0, 300) } : p;
}, false);

/* ---------- Weekly challenges and learning goals ---------- */
export function claimChallenge(id: string) {
  update((S) => {
    const days = weekDays();
    const c = WEEKLY.find((x) => x.id === id);
    const k = challengeKey(days, id);
    if (!c || S.wk?.[k] || c.value(S, days) < c.goal) return;
    S.wk = { ...(S.wk ?? {}), [k]: today() };
    toast.success(`+${WEEK_XP} XP · ${c.n} complete`);
  });
}
export const setWeeklyGoal = (n: number) => update((S) => { S.wg = Math.max(1, Math.min(50, Math.round(n) || 1)); }, false);
export function addGoal(t: string) {
  if (!t.trim()) return;
  update((S) => { S.goals = [...(S.goals ?? []), { id: newId(), t: t.trim().slice(0, 140) }]; }, false);
}
export const toggleGoal = (id: string) => update((S) => {
  S.goals = (S.goals ?? []).map((g) => { if (g.id !== id) return g; const { done, ...rest } = g; return done ? rest : { ...rest, done: today() }; });
}, false);
export const removeGoal = (id: string) => update((S) => { S.goals = (S.goals ?? []).filter((g) => g.id !== id); }, false);
