import { createFileRoute, Link } from "@tanstack/react-router";
import { Briefcase, CheckCircle2, Trophy } from "lucide-react";
import { useSP } from "@/lib/store";
import { AC, SK, SP_PROJECTS, boardTasks, sp, stat, taskProgress } from "@/lib/skillpath";
import { pageHead } from "@/lib/head";
import { BADGE_ICONS, Bar, SkillIcon, Tag, btnPrimary } from "@/components/app/ui";

export const Route = createFileRoute("/portfolio")({
  head: () => pageHead("My Portfolio", "A student portfolio of skills, projects, achievements and milestones."),
  component: Portfolio,
});

function Portfolio() {
  const S = useSP();
  const s = stat(S);
  const name = S.p?.name || "Learner";
  const entries = SK.map((k) => ({ k, p: S.pr[k.id] ?? {} })).filter((x) => x.p.on || x.p.done || x.p.n).map((x) => ({ ...x, tp: taskProgress(boardTasks(SP_PROJECTS[x.k.id]?.steps ?? [], x.p)) }));
  const skills = SK.filter((k) => sp(S, k) > 0).sort((a, b) => sp(S, b) - sp(S, a));
  const badges = AC.filter((a) => S.ach?.[a.n]);
  return (
    <div className="space-y-6 animate-fade-up">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-6 ring-1 ring-primary/30 sm:p-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid size-24 shrink-0 place-items-center rounded-full bg-gradient-primary text-4xl font-extrabold text-primary-foreground ring-4 ring-white/20 glow">{name.charAt(0).toUpperCase()}</div>
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/70">Student portfolio</div>
            <h1 className="text-3xl font-extrabold text-primary-foreground">{name}</h1>
            <p className="text-primary-foreground/80">{S.p?.goal || "Learning by building real projects on SkillPath."}</p>
            <div className="mt-3 flex flex-wrap gap-2"><Tag tone="primary">{entries.length} projects</Tag><Tag tone="primary">{s.xp} XP</Tag><Tag tone="primary">{badges.length} badges</Tag></div>
          </div>
        </div>
      </section>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Briefcase className="size-5" /> Projects</h2>
          {entries.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {entries.map(({ k, p, tp }) => (
                <article key={k.id} className="glass lift flex flex-col p-5">
                  <div className="flex items-center justify-between"><SkillIcon id={k.id} /><Tag tone={p.done ? "success" : "gold"}>{p.done ? "Completed" : "In progress"}</Tag></div>
                  <h3 className="mt-3 font-bold">{k.proj}</h3>
                  <p className="text-xs text-muted-foreground">{k.n} · {k.c}</p>
                  <p className="mt-2 flex-1 text-sm">{p.n || <span className="text-muted-foreground">Add a short reflection in Project Lab to explain what you learned.</span>}</p>
                  <div className="mt-3 flex items-center gap-2"><Bar value={tp} className="h-1.5" /><span className="text-[11px] font-bold">{tp}% of tasks</span></div>
                  {p.url && /^https?:\/\//.test(p.url) && <a href={p.url} target="_blank" rel="noreferrer" className="mt-2 truncate text-xs font-semibold text-cyan">View my work ↗</a>}
                  <Link to="/lab" search={{ skill: k.id }} className="mt-3 text-xs font-semibold text-primary-glow">Edit in Project Lab →</Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="glass p-10 text-center"><Briefcase className="mx-auto size-10 text-muted-foreground" /><h3 className="mt-3 font-bold">Every portfolio starts with one project.</h3><p className="text-sm text-muted-foreground">Choose a skill, start its project and record what you build.</p><Link to="/lab" className={`${btnPrimary} mt-4`}>Explore project ideas</Link></div>
          )}
        </section>
        <aside className="space-y-6">
          <section className="glass p-5">
            <h2 className="mb-3 font-bold">Skills</h2>
            {skills.length ? skills.map((k) => <div key={k.id} className="mb-3"><div className="mb-1 flex justify-between text-sm"><span>{k.n}</span><b>{sp(S, k)}%</b></div><Bar value={sp(S, k)} className="h-1.5" /></div>) : <p className="text-sm text-muted-foreground">Skills you start will appear here.</p>}
          </section>
          <section className="glass p-5">
            <h2 className="mb-3 flex items-center gap-2 font-bold"><Trophy className="size-4" /> Achievements</h2>
            {badges.length ? <div className="flex flex-wrap gap-2">{badges.map((a) => { const I = BADGE_ICONS[a.i] ?? Trophy; return <span key={a.n} title={a.n} className="grid size-11 place-items-center rounded-xl bg-linear-to-br from-gold to-primary-glow text-background"><I className="size-5" /></span>; })}</div> : <p className="text-sm text-muted-foreground">No badges yet.</p>}
          </section>
          <section className="glass p-5">
            <h2 className="mb-3 font-bold">Milestones</h2>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2"><CheckCircle2 className="size-4 text-success" />{s.les} lessons completed</li>
              <li className="flex gap-2"><CheckCircle2 className="size-4 text-success" />{s.pr} projects completed</li>
              <li className="flex gap-2"><CheckCircle2 className="size-4 text-success" />{s.rm} roadmaps finished</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
