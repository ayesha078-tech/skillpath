import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Check, Flame, Lock } from "lucide-react";
import trophy from "@/assets/trophy.webp";
import { useSP } from "@/lib/store";
import { AC, WEEKLY, WEEK_XP, challengeKey, level, stat, weekDays } from "@/lib/skillpath";
import { claimChallenge } from "@/lib/actions";
import { pageHead } from "@/lib/head";
import { BADGE_ICONS, Bar, DAY_LABELS, PageHeader, Tag, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/achievements")({
  head: () => pageHead("Achievements", "Collect badges and level up as you learn on SkillPath."),
  component: Achievements,
});

function Achievements() {
  const S = useSP();
  const s = stat(S);
  const got = S.ach ?? {};
  const lv = level(s.xp);
  const days = weekDays();
  const sources: [string, number][] = [["Lessons", s.les * 10], ["Missions", s.mis * 20], ["Projects", s.pr * 50], ["Roadmaps", s.rm * 100], ["Skill journeys", s.cb * 150], ["Weekly challenges", s.wk * WEEK_XP]];
  return (
    <div className="animate-fade-up">
      <PageHeader title="Achievements" sub="Collect badges and show off your progress!" />
      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="glass glow relative flex items-center gap-5 overflow-hidden p-6">
          <img src={trophy} alt="" className="w-28 shrink-0 mix-blend-screen sm:w-36 animate-float" />
          <div className="min-w-0 flex-1">
            <div className="text-3xl font-extrabold">Level {lv}</div>
            <div className="text-sm text-muted-foreground">{lv >= 10 ? "Skill Master" : lv >= 5 ? "Skill Learner" : "Rising Explorer"}</div>
            <div className="mt-3 text-xs text-muted-foreground">{s.xp.toLocaleString()} / {(lv * 100).toLocaleString()} XP · {100 - (s.xp % 100)} XP to level {lv + 1}</div>
            <Bar value={s.xp % 100} className="mt-1.5" />
          </div>
        </section>
        <div className="grid grid-cols-3 gap-3">
          {[[Object.keys(got).length, "Badges earned"], [s.rm, "Roadmaps done"], [s.st, "Day streak"]].map(([v, l]) => (
            <div key={String(l)} className="glass grid place-items-center p-4 text-center"><div className="text-2xl font-extrabold text-primary-glow">{v}</div><div className="text-[11px] text-muted-foreground">{l}</div></div>
          ))}
        </div>
      </div>
      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="glass p-5">
          <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold"><CalendarDays className="size-5 text-cyan" /> Weekly challenges</h2>
            <span className="text-xs text-muted-foreground">Resets every Monday · +{WEEK_XP} XP each</span>
          </div>
          <ul className="space-y-3">
            {WEEKLY.map((c) => {
              const v = Math.min(c.goal, c.value(S, days));
              const claimed = !!S.wk?.[challengeKey(days, c.id)];
              return (
                <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-secondary/40 p-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold">{c.n}</div>
                    <div className="text-xs text-muted-foreground">{c.ds}</div>
                    <div className="mt-2 flex items-center gap-2"><Bar value={(v / c.goal) * 100} className="h-1.5" /><span className="text-[11px] font-bold">{v}/{c.goal}</span></div>
                  </div>
                  {claimed ? <Tag tone="success"><Check className="mr-1 size-3" />Claimed</Tag>
                    : <button type="button" className={btnPrimary} disabled={v < c.goal} onClick={() => claimChallenge(c.id)}>Claim +{WEEK_XP} XP</button>}
                </li>
              );
            })}
          </ul>
        </section>
        <div className="space-y-4">
          <section className="glass p-5">
            <h2 className="flex items-center gap-2 font-bold"><Flame className="size-5 text-gold" /> Learning streak · {s.st} day{s.st === 1 ? "" : "s"}</h2>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {days.map((d, i) => (
                <div key={d} className="text-center">
                  <div className={cn("mx-auto grid size-9 place-items-center rounded-full text-xs font-bold", S.days[d] ? "bg-linear-to-br from-gold to-primary-glow text-background" : "bg-muted text-muted-foreground")}>{S.days[d] ? <Flame className="size-4" /> : ""}</div>
                  <div className="mt-1 text-[10px] text-muted-foreground">{DAY_LABELS[i]}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">A day counts when you complete a lesson, mission or project.</p>
          </section>
          <section className="glass p-5">
            <h2 className="mb-3 font-bold">Where your XP came from</h2>
            <ul className="space-y-1.5 text-sm">
              {sources.map(([l, v]) => <li key={l} className="flex justify-between"><span className="text-muted-foreground">{l}</span><b>{v} XP</b></li>)}
            </ul>
          </section>
        </div>
      </div>
      <h2 className="mb-3 text-lg font-bold">Your Badges <span className="text-sm font-normal text-muted-foreground">· {Object.keys(got).length}/{AC.length} unlocked</span></h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {AC.map((a) => {
          const u = got[a.n]; const Icon = BADGE_ICONS[a.i] ?? Lock;
          return (
            <div key={a.n} className={cn("glass flex flex-col items-center p-5 text-center transition-all", u ? "lift" : "opacity-55")}>
              <div className={cn("relative grid size-16 place-items-center rounded-2xl", u ? "bg-linear-to-br from-gold to-primary-glow text-background glow" : "bg-muted text-muted-foreground")}>
                <Icon className="size-8" />
                {!u && <Lock className="absolute -bottom-1 -right-1 size-5 rounded-full bg-background p-1" />}
              </div>
              <div className="mt-3 text-sm font-bold">{a.n}</div>
              <div className="mt-1 text-[11px] text-muted-foreground">{a.ds}</div>
              <div className="mt-3">{u ? <Tag tone="success">Unlocked {u}</Tag> : <Tag>Locked</Tag>}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
