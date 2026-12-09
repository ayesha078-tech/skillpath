import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Plus, Sparkles, X } from "lucide-react";
import { useSP } from "@/lib/store";
import { CB, SK, sk, sp, cp, SHORT } from "@/lib/skillpath";
import { startJourney } from "@/lib/actions";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, SkillIcon, Tag, btnGhost, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/combos")({
  head: () => pageHead("Skill Combination Builder", "Combine skills to discover journeys, outcomes and project ideas."),
  component: Combos,
});

function Combos() {
  const S = useSP();
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const matches = CB.map((c) => ({ c, hit: c.s.filter((i) => sel.includes(i)).length })).filter((m) => !sel.length || m.hit > 0).sort((a, b) => b.hit - a.hit);
  const ideas = sel.length >= 2 ? sel.map((id) => sk(id)).filter(Boolean).map((x) => x!.proj) : [];

  return (
    <div className="animate-fade-up">
      <PageHeader title="Skill Combination Builder" sub="Pick skills you like and see what you can become by combining them." />
      <section className="glass glow mb-6 p-6">
        <div className="mb-3 text-sm font-semibold">1. Choose your skills</div>
        <div className="flex flex-wrap gap-2">
          {SK.map((s) => {
            const on = sel.includes(s.id);
            return (
              <button key={s.id} onClick={() => toggle(s.id)} aria-pressed={on}
                className={cn("flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-semibold transition-all", on ? "border-primary bg-primary/25 glow" : "border-border bg-secondary/40 hover:border-primary/50")}>
                <SkillIcon id={s.id} size="sm" className="size-7" />{SHORT[s.id] ?? s.n}{on ? <X className="size-3" /> : <Plus className="size-3" />}
              </button>
            );
          })}
        </div>
        {sel.length > 0 && (
          <div className="mt-6 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="rounded-2xl bg-gradient-hero p-5">
              <div className="mb-3 text-sm font-semibold text-primary-foreground">2. Your combination</div>
              <div className="flex flex-wrap items-center gap-2">
                {sel.map((id, i) => <span key={id} className="flex items-center gap-2">{i > 0 && <Plus className="size-4 text-primary-foreground/60" />}<SkillIcon id={id} size="sm" /></span>)}
              </div>
              <p className="mt-3 text-sm text-primary-foreground/80">About {sel.reduce((a, id) => a + parseInt(sk(id)?.t ?? "0"), 0)} weeks of learning in total.</p>
              <button className="mt-3 text-xs font-semibold text-primary-foreground/80 underline" onClick={() => setSel([])}>Clear selection</button>
            </div>
            <div className="rounded-2xl bg-secondary/50 p-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-gold" /> 3. Project ideas</div>
              {ideas.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{ideas.map((i) => <li key={i}>{i}</li>)}<li>Combine them: build one showcase that uses all {sel.length} skills.</li></ul>
                : <p className="text-sm text-muted-foreground">Pick at least two skills to see combined project ideas.</p>}
            </div>
          </div>
        )}
      </section>
      <h2 className="mb-3 text-lg font-bold">{sel.length ? "Matching journeys" : "All skill journeys"}</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {matches.map(({ c, hit }) => {
          const started = !!S.cb[c.id]; const p = cp(S, c);
          const next = c.s.find((i) => { const x = sk(i); return x && sp(S, x) < 100; }) ?? c.s[0]!;
          return (
            <article key={c.id} className="glass lift flex flex-col p-5">
              <div className="flex -space-x-2">{c.s.map((i) => <SkillIcon key={i} id={i} size="sm" className="ring-2 ring-background" />)}</div>
              <h3 className="mt-4 font-bold">{c.n}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{c.ds}</p>
              <p className="mt-2 text-xs"><b>Outcome:</b> {c.f}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{sel.length > 0 && <Tag tone="primary">{hit}/{c.s.length} selected</Tag>}{started && <Tag tone="gold">Started</Tag>}</div>
              <div className="mt-auto pt-4">
                {started && <div className="mb-3 flex items-center gap-2"><Bar value={p} /><span className="text-xs font-bold">{p}%</span></div>}
                {started ? <Link to="/roadmaps" search={{ skill: next }} className={btnPrimary}>Continue journey <ArrowRight className="size-4" /></Link>
                  : <button className={btnGhost} onClick={() => startJourney(c.id)}>Start journey</button>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
