import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CheckCircle2, Star, Trophy, Flame, Gift } from "lucide-react";
import { heroImage } from "@/lib/hero";
import laptop from "@/assets/laptop.webp";
import { useSP } from "@/lib/store";
import { SK, MS, TAG, stat, sp, level, allKeys, sk, inProgress } from "@/lib/skillpath";
import { completeMission } from "@/lib/actions";
import { Bar, SkillIcon, StatCard, btnPrimary, btnGhost, Tag } from "@/components/app/ui";

export const Route = createFileRoute("/")({
 head: () => ({
  meta: [
    { title: "SkillPath — Discover Skills and Build Your Future" },
    {
      name: "description",
      content:
        "Discover new skills, explore learning roadmaps, complete practical projects, and track your growth with SkillPath, a student learning platform.",
    },
    { name: "robots", content: "noindex, nofollow" },
    {
      property: "og:title",
      content: "SkillPath — Discover Skills and Build Your Future",
    },
    {
      property: "og:description",
      content:
        "Explore skills, follow learning roadmaps, complete projects, and grow with SkillPath.",
    },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
}),
  component: Dashboard,
});

function Dashboard() {
  const S = useSP();
  const s = stat(S);
  const name = S.p?.name || "Learner";
  const current = inProgress(S);
  const cont = current[0];
  const contP = cont ? sp(S, cont) : 0;
  const interests = S.p?.interests ?? [];
  const rec = SK.filter((k) => sp(S, k) === 0 && (!interests.length || interests.includes(k.c))).slice(0, 4);
  const mission = MS[new Date().getDate() % MS.length]!;
  const recent = Object.entries(S.les).sort((a, b) => b[1].localeCompare(a[1])).slice(0, 5);
  const badges = Object.keys(S.ach ?? {}).length;

  return (
    <div className="space-y-6 animate-fade-up">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-6 ring-1 ring-primary/30 sm:p-10">
        <div className="relative z-10 max-w-md">
          <h1 className="text-3xl font-extrabold tracking-tight text-primary-foreground sm:text-4xl">{s.les || s.mis ? "Welcome back" : "Welcome"}, {name}!</h1>
          <p className="mt-3 text-primary-foreground/80">Keep learning, keep growing. Your next skill is just a click away.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/explore" className={btnPrimary}>Explore Skills <ArrowRight className="size-4" /></Link>
            <Link to="/discover" className="inline-flex items-center rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-white/20">Discover me</Link>
          </div>
        </div>
        <img src={heroImage(S.p)} alt="Student learning on a laptop" fetchPriority="high" width={900} height={675}
          className="pointer-events-none absolute -bottom-6 right-0 hidden h-[115%] w-auto mix-blend-screen md:block animate-float" />
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={<BookOpen className="size-5" />} value={SK.length} label="Skills available" />
        <StatCard icon={<CheckCircle2 className="size-5" />} value={s.learning} label="In progress" tone="success" />
        <StatCard icon={<Star className="size-5" />} value={s.xp.toLocaleString()} label={`Total XP · Level ${level(s.xp)}`} tone="gold" />
        <StatCard icon={<Trophy className="size-5" />} value={badges} label="Badges" tone="cyan" />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6 min-w-0">
          <section>
            <div className="mb-3 flex items-end justify-between">
              <div><h2 className="text-lg font-bold">Your Learning Journey</h2><p className="text-xs text-muted-foreground">{cont ? "Continue where you left off" : "Start whenever you are ready"}</p></div>
              <Link to="/roadmaps" className="text-xs font-semibold text-primary-glow">View all →</Link>
            </div>
            <div className="glass glow grid items-center gap-5 p-5 sm:grid-cols-[180px_minmax(0,1fr)]">
              <img src={laptop} alt="" loading="lazy" className="mx-auto w-40 mix-blend-screen" />
              {cont ? (
                <div className="min-w-0">
                  <div className="flex items-center gap-2"><SkillIcon id={cont.id} size="sm" /><h3 className="truncate text-lg font-bold">{cont.n}</h3></div>
                  <p className="mt-1 text-sm text-muted-foreground">{TAG[cont.id]} · {allKeys(cont).filter((k) => S.les[k]).length}/{allKeys(cont).length} lessons</p>
                  <div className="mt-4 flex items-center gap-3"><Bar value={contP} /><span className="text-sm font-bold">{contP}%</span></div>
                  <Link to="/roadmaps" search={{ skill: cont.id }} className={`${btnPrimary} mt-4`}>Continue Learning <ArrowRight className="size-4" /></Link>
                </div>
              ) : (
                <div className="min-w-0">
                  <h3 className="text-lg font-bold">You haven't started a skill yet</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Pick any skill you like. Your progress will show here once you complete your first lesson.</p>
                  <Link to="/explore" className={`${btnPrimary} mt-4`}>Choose a skill <ArrowRight className="size-4" /></Link>
                </div>
              )}
            </div>
            {current.length > 1 && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {current.slice(1, 5).map((k) => (
                  <Link key={k.id} to="/roadmaps" search={{ skill: k.id }} className="glass lift flex items-center gap-3 p-3">
                    <SkillIcon id={k.id} size="sm" />
                    <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{k.n}</div><Bar value={sp(S, k)} className="mt-1.5 h-1.5" /></div>
                    <span className="text-xs font-bold">{sp(S, k)}%</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-end justify-between"><h2 className="text-lg font-bold">Recommended for you</h2><Link to="/explore" className="text-xs font-semibold text-primary-glow">See all →</Link></div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {rec.map((k) => (
                <Link key={k.id} to="/skills/$id" params={{ id: k.id }} className="glass lift flex flex-col items-center p-4 text-center">
                  <SkillIcon id={k.id} />
                  <div className="mt-3 text-sm font-bold">{k.n}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">{TAG[k.id]}</div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="relative overflow-hidden rounded-2xl bg-gradient-primary p-5 glow">
            <Gift className="absolute -right-3 -top-3 size-24 text-primary-foreground/15" />
            <div className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/80">Today's mission</div>
            <div className="mt-1 text-lg font-bold text-primary-foreground">{mission.n}</div>
            <div className="mt-1 text-xs text-primary-foreground/80">{mission.c} · {mission.t} min · +20 XP</div>
            <button className="mt-4 w-full rounded-xl bg-white/15 py-2 text-sm font-semibold text-primary-foreground hover:bg-white/25 disabled:opacity-60" disabled={!!S.mis[mission.id]} onClick={() => completeMission(mission.id)}>
              {S.mis[mission.id] ? "Completed ✓" : "Mark completed"}
            </button>
          </section>
          <section className="glass p-5">
            <div className="flex items-center gap-3"><Flame className="size-8 text-gold" /><div><div className="text-2xl font-bold">{s.st} days</div><div className="text-xs text-muted-foreground">Current streak</div></div></div>
            <div className="mt-4 text-xs text-muted-foreground">{s.xp % 100}/100 XP to level {level(s.xp) + 1}</div>
            <Bar value={s.xp % 100} className="mt-1.5" />
          </section>
          <section className="glass p-5">
            <h2 className="mb-3 font-bold">Recent activity</h2>
            {recent.length ? (
              <ul className="space-y-3">
                {recent.map(([k, d]) => {
                  const [id, mi, li] = k.split(":");
                  const x = sk(id ?? "");
                  const lesson = x?.p[Number(mi)]?.l[Number(li)];
                  return (
                    <li key={k} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                      <div className="min-w-0"><div className="truncate font-medium">{lesson ?? "Lesson"}</div><div className="text-[11px] text-muted-foreground">{x?.n} · {d}</div></div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="text-center text-sm text-muted-foreground">
                <p>No lessons yet. Your first one will show here.</p>
                <Link to="/explore" className={`${btnGhost} mt-3`}>Choose a skill</Link>
              </div>
            )}
          </section>
          <Tag tone="primary">Progress is saved on this device</Tag>
        </aside>
      </div>
    </div>
  );
}
