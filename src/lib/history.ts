import type { State } from "./skillpath";
/** XP earned per day for the last n days, from dated lessons, missions and projects. */
export function xpHistory(S: State, n = 14, now = new Date()) {
  return [...Array(n)].map((_, i) => {
    const d = new Date(now); d.setDate(d.getDate() - (n - 1) + i);
    const k = d.toISOString().slice(0, 10);
    const xp = Object.values(S.les).filter((x) => x === k).length * 10
      + Object.values(S.mis).filter((x) => x === k).length * 20
      + Object.values(S.pr).filter((p) => p.done === k).length * 50;
    return { day: d.toLocaleDateString("en", { month: "short", day: "numeric" }), xp };
  });
}
