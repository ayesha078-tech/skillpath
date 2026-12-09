import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Check, Eye, EyeOff, FileCode2, Lightbulb, NotebookPen, Play, Trophy } from "lucide-react";
import { useSP } from "@/lib/store";
import { SK, SP_PROJECTS, sk } from "@/lib/skillpath";
import { finishProject, saveNote, startProject, toggleStep } from "@/lib/actions";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, SkillIcon, Tag, btnGhost, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/lab")({
  validateSearch: z.object({ skill: z.string().optional() }),
  head: () => pageHead("Project Lab", "A project workspace with instructions, checklists, notes and sample solutions."),
  component: Lab,
});

function Lab() {
  const S = useSP();
  const { skill } = Route.useSearch();
  const navigate = Route.useNavigate();
  const s = sk(skill ?? "") ?? SK[0]!;
  const x = SP_PROJECTS[s.id] ?? {};
  const p = S.pr[s.id] ?? {};
  const steps = x.steps ?? [];
  const ck = new Set(p.ck ?? []);
  const [note, setNote] = useState(p.n ?? "");
  const [reveal, setReveal] = useState(false);
  useEffect(() => { setNote(S.pr[s.id]?.n ?? ""); setReveal(false); }, [s.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="animate-fade-up">
      <PageHeader title="Project Lab" sub="Try it yourself first, then reveal a sample answer to compare." />
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="glass flex gap-2 overflow-x-auto p-2 lg:max-h-[75vh] lg:flex-col lg:overflow-y-auto">
          {SK.map((k) => {
            const st = S.pr[k.id];
            return (
              <button key={k.id} onClick={() => navigate({ to: ".", search: { skill: k.id } })}
                className={cn("flex shrink-0 items-center gap-2.5 rounded-xl p-2 text-left", k.id === s.id ? "bg-gradient-primary text-primary-foreground" : "hover:bg-secondary")}>
                <SkillIcon id={k.id} size="sm" />
                <div className="min-w-0"><div className="truncate text-xs font-semibold">{k.proj}</div><div className="text-[10px] opacity-70">{st?.done ? "Completed" : st?.on ? "In progress" : "Not started"}</div></div>
              </button>
            );
          })}
        </aside>
        <div className="min-w-0 space-y-5">
          <section className="glass glow p-6">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
              <SkillIcon id={s.id} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap gap-2"><Tag>{s.c}</Tag><Tag>{s.d}</Tag><Tag tone={p.done ? "success" : p.on ? "gold" : "default"}>{p.done ? `Completed ${p.done}` : p.on ? "In progress" : "Not started"}</Tag></div>
                <h2 className="mt-2 text-xl font-bold">{s.proj}</h2>
                <Link to="/skills/$id" params={{ id: s.id }} className="text-xs text-primary-glow">{s.n}</Link>
              </div>
            </div>
            <p className="mt-4 text-sm">{x.task}</p>
            {x.note && <p className="mt-3 flex gap-2 rounded-xl bg-gold/10 p-3 text-xs text-gold"><Lightbulb className="size-4 shrink-0" />{x.note}</p>}
            <div className="mt-5 flex flex-wrap gap-3">
              {p.done ? <span className="inline-flex items-center gap-2 text-sm font-semibold text-success"><Trophy className="size-4" /> Project complete · +50 XP earned</span>
                : p.on ? <button className={btnPrimary} onClick={() => finishProject(s.id)}><Check className="size-4" /> Mark complete (+50 XP)</button>
                  : <button className={btnPrimary} onClick={() => startProject(s.id)}><Play className="size-4" /> Start project</button>}
            </div>
          </section>
          <div className="grid gap-5 xl:grid-cols-2">
            <section className="glass p-6">
              <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Your checklist</h3><span className="text-xs text-muted-foreground">{ck.size}/{steps.length}</span></div>
              <Bar value={steps.length ? (ck.size / steps.length) * 100 : 0} className="mb-4" />
              <ul className="space-y-2">
                {steps.map((st, i) => (
                  <li key={st}>
                    <button onClick={() => toggleStep(s.id, i)} className="flex w-full items-start gap-3 rounded-xl bg-secondary/40 p-3 text-left text-sm hover:bg-secondary">
                      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2", ck.has(i) ? "border-success bg-success text-background" : "border-muted-foreground/40")}>{ck.has(i) && <Check className="size-3" />}</span>
                      <span className={cn(ck.has(i) && "text-muted-foreground line-through")}>{st}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section className="glass p-6">
              <h3 className="mb-3 flex items-center gap-2 font-bold"><NotebookPen className="size-4" /> Notes & reflection</h3>
              <label htmlFor="note" className="sr-only">Project notes</label>
              <textarea id="note" rows={8} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => saveNote(s.id, note)}
                placeholder="What did you build? What did you learn?" className="w-full rounded-xl border border-border bg-secondary/40 p-3 text-sm outline-hidden focus:border-primary" />
              <button className={`${btnGhost} mt-3`} onClick={() => saveNote(s.id, note)}>Save notes</button>
              <p className="mt-2 text-[11px] text-muted-foreground">Notes appear in your portfolio.</p>
            </section>
          </div>
          <section className="glass p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-bold"><FileCode2 className="size-4" /> Sample solution</h3>
              <button className={btnGhost} onClick={() => setReveal(!reveal)}>{reveal ? <><EyeOff className="size-4" /> Hide solution</> : <><Eye className="size-4" /> Reveal solution</>}</button>
            </div>
            {reveal ? (
              <div className="mt-4 space-y-4 animate-fade-up">
                <div><div className="text-xs font-semibold uppercase text-muted-foreground">Sample answer</div><p className="mt-1 text-sm">{x.answer}</p></div>
                <div><div className="text-xs font-semibold uppercase text-muted-foreground">Why it works</div><p className="mt-1 text-sm">{x.explain}</p></div>
                {x.code && <pre className="overflow-x-auto rounded-xl border border-border bg-background/80 p-4 text-xs leading-relaxed"><code>{x.code}</code></pre>}
              </div>
            ) : <p className="mt-3 text-sm text-muted-foreground">Build your own version first, then reveal the sample to compare and improve.</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
