import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import trophy from "@/assets/trophy.webp";
import { useSP } from "@/lib/store";
import { AC, level, stat } from "@/lib/skillpath";
import { pageHead } from "@/lib/head";
import { BADGE_ICONS, Bar, PageHeader, Tag } from "@/components/app/ui";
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
  return (
    <div className="animate-fade-up">
      <PageHeader title="Achievements" sub="Collect badges and show off your progress!" />
      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="glass glow relative flex items-center gap-5 overflow-hidden p-6">
          <img src={trophy} alt="" className="w-28 shrink-0 mix-blend-screen sm:w-36 animate-float" />
          <div className="min-w-0 flex-1">
            <div className="text-3xl font-extrabold">Level {lv}</div>
            <div className="text-sm text-muted-foreground">{lv >= 10 ? "Skill Master" : lv >= 5 ? "Skill Learner" : "Rising Explorer"}</div>
            <div className="mt-3 text-xs text-muted-foreground">{s.xp.toLocaleString()} / {(lv * 100).toLocaleString()} XP</div>
            <Bar value={s.xp % 100} className="mt-1.5" />
          </div>
        </section>
        <div className="grid grid-cols-3 gap-3">
          {[[Object.keys(got).length, "Badges earned"], [s.rm, "Roadmaps done"], [s.st, "Day streak"]].map(([v, l]) => (
            <div key={String(l)} className="glass grid place-items-center p-4 text-center"><div className="text-2xl font-extrabold text-primary-glow">{v}</div><div className="text-[11px] text-muted-foreground">{l}</div></div>
          ))}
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
