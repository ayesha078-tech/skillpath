import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar as RBar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen, Check, ChevronLeft, ChevronRight, Clock, FolderCheck, Target, Flame, Trash2 } from "lucide-react";
import { useSP } from "@/lib/store";
import { SK, SP_PROJECTS, level, sp, stat, SHORT, boardTasks, dayActivity, iso, today, weekDays } from "@/lib/skillpath";
import { addGoal, removeGoal, setWeeklyGoal, toggleGoal } from "@/lib/actions";
import { cn } from "@/lib/utils";
import { xpHistory } from "@/lib/history";
import { pageHead } from "@/lib/head";
import { Bar, DAY_LABELS, PageHeader, Ring, StatCard, btnGhost } from "@/components/app/ui";

export const Route = createFileRoute("/growth")({
  head: () => pageHead("Growth Report", "Learning analytics: XP history, weekly activity, monthly calendar, goals and project statistics."),
  component: Growth,
});

const tip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" } };

function Growth() {
  const S = useSP();
  const s = stat(S);
  const hist = xpHistory(S);
  const skills = SK.filter((k) => sp(S, k) > 0).sort((a, b) => sp(S, b) - sp(S, a)).map((k) => ({ name: SHORT[k.id] ?? k.n.split(" ")[0], p: sp(S, k) }));
  const overall = Math.round(SK.reduce((a, k) => a + sp(S, k), 0) / SK.length);
  const days = weekDays();
  const week = days.map((d, i) => ({ day: DAY_LABELS[i] ?? "", ...dayActivity(S, d) }));
  const weekLessons = week.reduce((a, d) => a + d.les, 0);
  const goal = S.wg ?? 5;
  const [goalText, setGoalText] = useState("");
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  const monthDays = [...Array(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate())].map((_, i) => iso(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i + 1))));
  const activeInMonth = monthDays.filter((d) => S.days[d]).length;
  const projects = SK.map((k) => ({ p: S.pr[k.id], tasks: boardTasks(SP_PROJECTS[k.id]?.steps ?? [], S.pr[k.id] ?? {}) }));
  const prDone = projects.filter((x) => x.p?.done).length;
  const prDoing = projects.filter((x) => x.p?.on && !x.p.done).length;
  const startedTasks = projects.filter((x) => x.p?.on || x.p?.done).flatMap((x) => x.tasks);
  const submitGoal = (e: FormEvent) => { e.preventDefault(); addGoal(goalText); setGoalText(""); };
  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title="Growth Report" sub="Learning analytics from the activity saved to your account on this device." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard icon={<BookOpen className="size-5" />} value={s.les} label="Lessons completed" />
        <StatCard icon={<Target className="size-5" />} value={s.mis} label="Missions completed" tone="cyan" />
        <StatCard icon={<FolderCheck className="size-5" />} value={s.pr} label="Projects completed" tone="success" />
        <StatCard icon={<Clock className="size-5" />} value={`${s.hrs}h`} label="Learning time" tone="gold" />
        <StatCard icon={<Flame className="size-5" />} value={s.st} label="Day streak" tone="gold" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="glass min-w-0 p-5">
          <div className="mb-4 flex items-end justify-between"><h2 className="font-bold">XP history · last 14 days</h2><span className="text-xs text-muted-foreground">{hist.reduce((a, d) => a + d.xp, 0)} XP</span></div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hist} margin={{ left: -20, right: 8 }}>
                <defs><linearGradient id="xpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--primary-glow)" stopOpacity={0.6} /><stop offset="1" stopColor="var(--primary-glow)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} interval={2} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...tip} />
                <Area type="monotone" dataKey="xp" stroke="var(--primary-glow)" strokeWidth={3} fill="url(#xpg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="glass flex flex-col items-center p-5 text-center">
          <h2 className="mb-3 self-start font-bold">Overall progress</h2>
          <Ring value={overall} size={150} label="of all skills" />
          <div className="mt-4 w-full text-left text-xs text-muted-foreground">Level {level(s.xp)} · {s.xp % 100}/100 XP to next</div>
          <Bar value={s.xp % 100} className="mt-1.5" />
        </section>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass min-w-0 p-5">
          <div className="mb-4 flex items-end justify-between"><h2 className="font-bold">Weekly activity</h2><span className="text-xs text-muted-foreground">{week.reduce((a, d) => a + d.xp, 0)} XP this week</span></div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={week} margin={{ left: -20 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} cursor={{ fill: "var(--accent)", opacity: 0.3 }} />
                <RBar dataKey="les" name="Lessons" stackId="a" fill="var(--chart-1)" />
                <RBar dataKey="mis" name="Missions" stackId="a" fill="var(--chart-2)" />
                <RBar dataKey="pr" name="Projects" stackId="a" fill="var(--chart-4)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-chart-1" />Lessons</span>
            <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-chart-2" />Missions</span>
            <span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-chart-4" />Projects</span>
          </div>
        </section>
        <section className="glass min-w-0 p-5">
          <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <h2 className="truncate font-bold">{first.toLocaleDateString("en", { month: "long", year: "numeric", timeZone: "UTC" })}</h2>
            <div className="flex items-center gap-1">
              <button type="button" aria-label="Previous month" onClick={() => setOffset(offset - 1)} className="grid size-8 place-items-center rounded-lg bg-secondary hover:bg-accent"><ChevronLeft className="size-4" /></button>
              <button type="button" aria-label="Next month" disabled={offset >= 0} onClick={() => setOffset(offset + 1)} className="grid size-8 place-items-center rounded-lg bg-secondary hover:bg-accent disabled:opacity-40"><ChevronRight className="size-4" /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center" data-testid="month-calendar">
            {DAY_LABELS.map((d) => <div key={d} className="text-[10px] font-semibold text-muted-foreground">{d}</div>)}
            {[...Array((first.getUTCDay() + 6) % 7)].map((_, i) => <div key={`pad${i}`} />)}
            {monthDays.map((d) => {
              const a = dayActivity(S, d);
              return (
                <div key={d} title={S.days[d] ? `${d}: ${a.les} lessons, ${a.mis} missions, ${a.pr} projects` : `${d}: no activity`}
                  className={cn("grid aspect-square place-items-center rounded-lg text-xs font-semibold", S.days[d] ? "bg-gradient-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground", d === today() && "ring-2 ring-cyan")}>
                  {Number(d.slice(8))}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{activeInMonth} active day{activeInMonth === 1 ? "" : "s"} this month. Highlighted days are days you recorded learning.</p>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass p-5">
          <h2 className="mb-3 font-bold">Learning goals</h2>
          <div className="rounded-xl bg-secondary/40 p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <label htmlFor="weekly-goal" className="text-sm font-semibold">Lessons I want to finish each week</label>
              <input id="weekly-goal" type="number" min={1} max={50} value={goal} onChange={(e) => setWeeklyGoal(Number(e.target.value))} className="w-20 rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm outline-hidden focus:border-primary" />
            </div>
            <div className="mt-3 flex items-center gap-3"><Bar value={Math.min(100, (weekLessons / goal) * 100)} /><b className="text-sm">{weekLessons}/{goal}</b></div>
            <p className="mt-2 text-xs text-muted-foreground">{weekLessons >= goal ? "Goal reached this week. Well done!" : `${goal - weekLessons} more lesson${goal - weekLessons === 1 ? "" : "s"} to reach this week's goal.`}</p>
          </div>
          <ul className="mt-4 space-y-2">
            {(S.goals ?? []).map((g) => (
              <li key={g.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-secondary/40 p-3">
                <button type="button" aria-label={g.done ? `Mark "${g.t}" as not done` : `Mark "${g.t}" as done`} aria-pressed={!!g.done} onClick={() => toggleGoal(g.id)}
                  className={cn("grid size-6 place-items-center rounded-full border-2", g.done ? "border-success bg-success text-background" : "border-muted-foreground/40")}>{g.done && <Check className="size-3.5" />}</button>
                <div className="min-w-0"><div className={cn("text-sm", g.done && "text-muted-foreground line-through")}>{g.t}</div>{g.done && <div className="text-[11px] text-muted-foreground">Reached {g.done}</div>}</div>
                <button type="button" aria-label={`Delete goal "${g.t}"`} onClick={() => removeGoal(g.id)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
          <form onSubmit={submitGoal} className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <label htmlFor="new-goal" className="sr-only">New learning goal</label>
            <input id="new-goal" value={goalText} onChange={(e) => setGoalText(e.target.value)} maxLength={140} placeholder="e.g. Finish the Web Development roadmap" className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm outline-hidden focus:border-primary" />
            <button type="submit" className={btnGhost} disabled={!goalText.trim()}>Add goal</button>
          </form>
        </section>
        <section className="glass p-5">
          <h2 className="mb-3 font-bold">Project statistics</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[[SK.length - prDone - prDoing, "Not started"], [prDoing, "In progress"], [prDone, "Completed"]].map(([v, l]) => (
              <div key={String(l)} className="rounded-xl bg-secondary/50 p-4"><div className="text-2xl font-extrabold text-primary-glow">{v}</div><div className="text-[11px] text-muted-foreground">{l}</div></div>
            ))}
          </div>
          <h3 className="mb-2 mt-5 text-sm font-bold">Tasks in the projects you started</h3>
          {startedTasks.length ? (
            <ul className="space-y-2 text-sm">
              {([["todo", "To Do"], ["doing", "In Progress"], ["done", "Completed"]] as const).map(([k, l]) => {
                const n = startedTasks.filter((t) => t.s === k).length;
                return <li key={k}><div className="mb-1 flex justify-between"><span className="text-muted-foreground">{l}</span><b>{n}</b></div><Bar value={(n / startedTasks.length) * 100} className="h-1.5" /></li>;
              })}
            </ul>
          ) : <p className="text-sm text-muted-foreground">Start a project in Project Lab to see its tasks here.</p>}
        </section>
      </div>

      <section className="glass p-5">
        <h2 className="mb-4 font-bold">Skill progress</h2>
        {skills.length ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skills} margin={{ left: -20 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} cursor={{ fill: "var(--accent)", opacity: 0.3 }} />
                <RBar dataKey="p" name="Progress %" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="py-8 text-center text-sm text-muted-foreground">Your first completed lesson will appear here.</p>}
      </section>
      <p className="text-xs text-muted-foreground">This report uses activity recorded in SkillPath. It does not measure ability or guarantee career outcomes.</p>
    </div>
  );
}
