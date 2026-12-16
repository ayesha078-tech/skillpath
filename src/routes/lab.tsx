import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, FileCode2, Kanban, Lightbulb, NotebookPen, Play, Plus, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { useSP } from "@/lib/store";
import { SK, SP_PROJECTS, boardTasks, sk, taskProgress, type BoardTask, type TaskStatus } from "@/lib/skillpath";
import { addTask, finishProject, moveStep, moveTask, removeTask, saveNote, saveProjectUrl, startProject } from "@/lib/actions";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, SkillIcon, Tag, btnGhost, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/lab")({
  validateSearch: z.object({ skill: z.string().optional() }),
  head: () => pageHead("Project Lab", "A project workspace with instructions, checklists, notes and sample solutions."),
  component: Lab,
});

const COLUMNS: [TaskStatus, string, string][] = [["todo", "To Do", "text-muted-foreground"], ["doing", "In Progress", "text-gold"], ["done", "Completed", "text-success"]];

function Lab() {
  const S = useSP();
  const { skill } = Route.useSearch();
  const navigate = Route.useNavigate();
  const s = sk(skill ?? "") ?? SK[0]!;
  const x = SP_PROJECTS[s.id] ?? {};
  const p = S.pr[s.id] ?? {};
  const tasks = boardTasks(x.steps ?? [], p);
  const move = (t: BoardTask, to: TaskStatus) => (t.step !== undefined ? moveStep(s.id, t.step, to) : moveTask(s.id, t.key, to));
  const [task, setTask] = useState("");
  const [url, setUrl] = useState(p.url ?? "");
  const [note, setNote] = useState(p.n ?? "");
  const [reveal, setReveal] = useState(false);
  useEffect(() => { setNote(S.pr[s.id]?.n ?? ""); setUrl(S.pr[s.id]?.url ?? ""); setTask(""); setReveal(false); }, [s.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="animate-fade-up">
      <PageHeader title="Project Lab" sub="Plan your tasks, build the project, then reveal a sample answer to compare." />
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="glass flex gap-2 overflow-x-auto p-2 lg:max-h-[75vh] lg:flex-col lg:overflow-y-auto">
          {SK.map((k) => {
            const st = S.pr[k.id];
            return (
              <button key={k.id} onClick={() => navigate({ to: ".", search: { skill: k.id } })}
                className={cn("flex shrink-0 items-center gap-2.5 rounded-xl p-2 text-left", k.id === s.id ? "bg-gradient-primary text-primary-foreground" : "hover:bg-secondary")}>
                <SkillIcon id={k.id} size="sm" />
                <div className="min-w-0"><div className="truncate text-xs font-semibold">{k.proj}</div><div className="text-[10px] opacity-70">{st?.done ? "Completed" : st?.on ? `In progress · ${taskProgress(boardTasks(SP_PROJECTS[k.id]?.steps ?? [], st))}%` : "Not started"}</div></div>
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
            <section className="glass p-6 xl:col-span-2">
              <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <h3 className="flex items-center gap-2 font-bold"><Kanban className="size-4" /> Task board</h3>
                <span className="text-xs text-muted-foreground">{tasks.filter((t) => t.s === "done").length}/{tasks.length} completed · saved automatically</span>
              </div>
              <Bar value={taskProgress(tasks)} className="mb-4" />
              <div className="grid gap-4 md:grid-cols-3">
                {COLUMNS.map(([status, title, tone]) => {
                  const col = tasks.filter((t) => t.s === status);
                  const at = COLUMNS.findIndex((c) => c[0] === status);
                  return (
                    <div key={status} data-testid={`column-${status}`} className="rounded-2xl border border-border bg-secondary/30 p-3"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { const k = e.dataTransfer.getData("text/plain"); const t = tasks.find((x) => x.key === k); if (t) move(t, status); }}>
                      <div className="mb-3 flex items-center justify-between"><h4 className={cn("text-sm font-bold", tone)}>{title}</h4><span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold">{col.length}</span></div>
                      <ul className="space-y-2">
                        {col.map((t) => (
                          <li key={t.key} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", t.key)} className="cursor-grab rounded-xl border border-border bg-background/60 p-3 text-sm">
                            <div className={cn(status === "done" && "text-muted-foreground line-through")}>{t.t}</div>
                            <div className="mt-2 flex items-center gap-1">
                              {at > 0 && <button type="button" aria-label={`Move "${t.t}" to ${COLUMNS[at - 1]?.[1]}`} onClick={() => move(t, COLUMNS[at - 1]![0])} className="grid size-7 place-items-center rounded-lg bg-secondary hover:bg-accent"><ArrowLeft className="size-3.5" /></button>}
                              {at < 2 && <button type="button" aria-label={`Move "${t.t}" to ${COLUMNS[at + 1]?.[1]}`} onClick={() => move(t, COLUMNS[at + 1]![0])} className="grid size-7 place-items-center rounded-lg bg-secondary hover:bg-accent"><ArrowRight className="size-3.5" /></button>}
                              {t.step === undefined && <button type="button" aria-label={`Delete task "${t.t}"`} onClick={() => removeTask(s.id, t.key)} className="ml-auto grid size-7 place-items-center rounded-lg text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>}
                            </div>
                          </li>
                        ))}
                        {!col.length && <li className="rounded-xl border border-dashed border-border p-3 text-center text-xs text-muted-foreground">Nothing here</li>}
                      </ul>
                    </div>
                  );
                })}
              </div>
              <form className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2" onSubmit={(e) => { e.preventDefault(); addTask(s.id, task); setTask(""); }}>
                <label htmlFor="new-task" className="sr-only">New task</label>
                <input id="new-task" value={task} onChange={(e) => setTask(e.target.value)} maxLength={140} placeholder="Add your own task..." className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm outline-hidden focus:border-primary" />
                <button type="submit" className={btnGhost} disabled={!task.trim()}><Plus className="size-4" /> Add task</button>
              </form>
            </section>
            <section className="glass p-6 xl:col-span-2">
              <h3 className="mb-3 flex items-center gap-2 font-bold"><NotebookPen className="size-4" /> Notes & reflection</h3>
              <label htmlFor="note" className="sr-only">Project notes</label>
              <textarea id="note" rows={5} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => saveNote(s.id, note)}
                placeholder="What did you build? What did you learn?" className="w-full rounded-xl border border-border bg-secondary/40 p-3 text-sm outline-hidden focus:border-primary" />
              <label htmlFor="project-url" className="mb-1.5 mt-3 block text-xs font-semibold text-muted-foreground">Link to your finished work (optional)</label>
              <input id="project-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} onBlur={() => saveProjectUrl(s.id, url)} placeholder="https://..." className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm outline-hidden focus:border-primary" />
              <button className={`${btnGhost} mt-3`} onClick={() => { saveNote(s.id, note); saveProjectUrl(s.id, url); toast.success("Project saved"); }}>Save notes</button>
              <p className="mt-2 text-[11px] text-muted-foreground">Notes and the link appear in your portfolio.</p>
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
