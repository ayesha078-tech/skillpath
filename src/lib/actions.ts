import { toast } from "sonner";
import { update } from "./store";
import { sk, sp, today } from "./skillpath";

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
