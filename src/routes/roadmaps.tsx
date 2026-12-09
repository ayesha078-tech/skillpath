import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Check, Circle, PlayCircle, ArrowRight } from "lucide-react";
import rocket from "@/assets/rocket.webp";
import { useSP } from "@/lib/store";
import { SK, sk, sp, videoUrl, lk, allKeys, inProgress } from "@/lib/skillpath";
import { toggleLesson } from "@/lib/actions";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, Pill, SkillIcon } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/roadmaps")({
  validateSearch: z.object({ skill: z.string().optional(), cat: z.string().optional() }),
  head: () => pageHead("Roadmaps", "Structured learning paths for every skill, with Urdu video resources for each lesson."),
  component: Roadmaps,
});
const CATS = ["All", ...new Set(SK.map((s) => s.c))];

function Roadmaps() {
  const S = useSP();
  const { skill, cat = "All" } = Route.useSearch();
  const navigate = Route.useNavigate();
  // No roadmap is shown as "yours" until the learner picks one or has started one.
  const s = sk(skill ?? "") ?? inProgress(S)[0];
  const p = s ? sp(S, s) : 0;
  const keys = s ? allKeys(s) : [];
  const next = keys.find((k) => !S.les[k]);
  const list = SK.filter((x) => cat === "All" || x.c === cat);

  return (
    <div className="animate-fade-up">
      <PageHeader title="Roadmaps" sub="Follow structured learning paths to master any skill!" />
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {CATS.map((c) => <Pill key={c} active={cat === c} onClick={() => navigate({ to: ".", search: (pr) => ({ ...pr, cat: c === "All" ? undefined : c }) })}>{c}</Pill>)}
      </div>
      <div className="mb-6 flex gap-3 overflow-x-auto pb-2">
        {list.map((x) => (
          <button key={x.id} onClick={() => navigate({ to: ".", search: (pr) => ({ ...pr, skill: x.id }) })}
            className={cn("glass flex shrink-0 items-center gap-2 px-3 py-2 text-left transition-all", x.id === s?.id ? "glow border-primary" : "opacity-80 hover:opacity-100")}>
            <SkillIcon id={x.id} size="sm" /><div><div className="text-xs font-bold">{x.n}</div><div className="text-[10px] text-muted-foreground">{sp(S, x)}% done</div></div>
          </button>
        ))}
      </div>

      {!s ? (
        <section className="glass glow p-8 text-center">
          <h2 className="text-xl font-bold">Choose a skill to see its roadmap</h2>
          <p className="mt-2 text-sm text-muted-foreground">Tap any skill above. Nothing is started until you pick one.</p>
        </section>
      ) : (<>
      <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-hero p-6 ring-1 ring-primary/30">
        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-3"><SkillIcon id={s.id} /><div><h2 className="text-xl font-bold text-primary-foreground">{s.n} Roadmap</h2><p className="text-sm text-primary-foreground/75">{s.d} → Advanced · {s.t}</p></div></div>
          <div className="mt-5 flex items-center gap-3"><Bar value={p} className="bg-white/15" /><span className="font-bold text-primary-foreground">{p}%</span></div>
          <p className="mt-2 text-xs text-primary-foreground/75">{keys.filter((k) => S.les[k]).length} of {keys.length} lessons complete</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {next && <button className="rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-white/25" onClick={() => document.getElementById(next)?.scrollIntoView({ behavior: "smooth", block: "center" })}>Jump to next lesson</button>}
            <Link to="/skills/$id" params={{ id: s.id }} className="inline-flex items-center gap-1 rounded-xl px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-white/10">Skill details <ArrowRight className="size-4" /></Link>
          </div>
        </div>
        <img src={rocket} alt="" className="pointer-events-none absolute -right-4 -top-4 hidden w-64 mix-blend-screen sm:block animate-float" />
      </section>

      <ol className="relative space-y-6 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-0.5 before:bg-linear-to-b before:from-primary before:to-muted">
        {s.p.map((m, mi) => {
          const done = m.l.filter((_, li) => S.les[lk(s.id, mi, li)]).length;
          const all = done === m.l.length;
          return (
            <li key={m.n} className="relative pl-14">
              <span className={cn("absolute left-0 top-0 grid size-10 place-items-center rounded-full font-bold ring-4 ring-background", all ? "bg-success text-background" : done ? "bg-gradient-primary text-primary-foreground glow" : "bg-muted text-muted-foreground")}>
                {all ? <Check className="size-5" /> : mi + 1}
              </span>
              <div className="glass p-5">
                <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <div className="min-w-0"><h3 className="truncate font-bold">Stage {mi + 1} · {m.n}</h3><div className={cn("text-xs", all ? "text-success" : done ? "text-primary-glow" : "text-muted-foreground")}>{all ? "Complete" : done ? "In progress" : "Upcoming"} · {done}/{m.l.length}</div></div>
                </div>
                <ul className="divide-y divide-border">
                  {m.l.map((l, li) => {
                    const k = lk(s.id, mi, li); const on = !!S.les[k];
                    return (
                      <li key={k} id={k} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                        <label className="flex min-w-0 cursor-pointer items-center gap-3">
                          <input type="checkbox" className="peer sr-only" checked={on} onChange={(e) => toggleLesson(k, e.target.checked)} />
                          <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring", on ? "border-success bg-success text-background" : "border-muted-foreground/40")}>
                            {on ? <Check className="size-3.5" /> : <Circle className="size-0" />}
                          </span>
                          <span className={cn("text-sm", on && "text-muted-foreground line-through")}>{l}</span>
                        </label>
                        <a href={videoUrl(s, l)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-destructive/15 px-2.5 py-1 text-[11px] font-semibold text-destructive hover:bg-destructive/25">
                          <PlayCircle className="size-3.5" /> <span className="hidden sm:inline">Urdu video</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
      </>)}
    </div>
  );
}
