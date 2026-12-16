import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useSP } from "@/lib/store";
import { SK, SP_PROJECTS, boardTasks, taskProgress } from "@/lib/skillpath";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, Pill, SkillIcon, Tag } from "@/components/app/ui";

export const Route = createFileRoute("/projects")({
  head: () => pageHead("Projects", "Build real projects for every skill and showcase what you can do."),
  component: Projects,
});
const STATUS = ["All", "Not started", "In progress", "Completed"];
const CATS = ["All", ...new Set(SK.map((s) => s.c))];

function Projects() {
  const S = useSP();
  const [st, setSt] = useState("All");
  const [cat, setCat] = useState("All");
  const status = (id: string) => { const p = S.pr[id]; return p?.done ? "Completed" : p?.on ? "In progress" : "Not started"; };
  const list = SK.filter((s) => (cat === "All" || s.c === cat) && (st === "All" || status(s.id) === st));
  return (
    <div className="animate-fade-up">
      <PageHeader title="Projects" sub="Build real projects and showcase your skills!" right={<Link to="/lab" className="hidden rounded-xl bg-gradient-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground glow sm:inline-flex">Open Project Lab</Link>} />
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">{STATUS.map((c) => <Pill key={c} active={st === c} onClick={() => setSt(c)}>{c}</Pill>)}</div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">{CATS.map((c) => <Pill key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Pill>)}</div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => {
          const x = SP_PROJECTS[s.id] ?? {}; const t = status(s.id);
          return (
            <article key={s.id} className="glass lift flex flex-col overflow-hidden">
              <div className="relative grid h-36 place-items-center bg-gradient-hero">
                <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_30%,white_1px,transparent_1px)] [background-size:22px_22px]" />
                <SkillIcon id={s.id} size="lg" className="animate-float" />
                <span className="absolute right-3 top-3"><Tag tone={t === "Completed" ? "success" : t === "In progress" ? "gold" : "default"}>{t}</Tag></span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="text-[11px] font-semibold uppercase text-muted-foreground">{s.n}</div>
                <h3 className="mt-1 font-bold">{s.proj}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">{x.task}</p>
                {t !== "Not started" && <div className="mt-3 flex items-center gap-2"><Bar value={taskProgress(boardTasks(x.steps ?? [], S.pr[s.id] ?? {}))} className="h-1.5" /><span className="text-[11px] font-bold">{taskProgress(boardTasks(x.steps ?? [], S.pr[s.id] ?? {}))}%</span></div>}
                <div className="mt-4 flex items-center justify-between"><Tag>{s.d}</Tag>
                  <Link to="/lab" search={{ skill: s.id }} className="inline-flex items-center gap-1 text-sm font-semibold text-primary-glow">View project <ArrowRight className="size-4" /></Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
