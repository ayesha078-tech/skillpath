import { dayActivity, type State } from "./skillpath";
/** XP earned per day for the last n days, from dated lessons, missions, projects and weekly challenges. */
export function xpHistory(S: State, n = 14, now = new Date()) {
  return [...Array(n)].map((_, i) => {
    const d = new Date(now); d.setDate(d.getDate() - (n - 1) + i);
    const k = d.toISOString().slice(0, 10);
    return { day: d.toLocaleDateString("en", { month: "short", day: "numeric" }), xp: dayActivity(S, k).xp };
  });
}
