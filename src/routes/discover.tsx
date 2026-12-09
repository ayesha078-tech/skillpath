import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Sparkles, RotateCcw } from "lucide-react";
import { useSP, update } from "@/lib/store";
import { QUESTIONS, TAG, skillRecommendations, today, type Discovery } from "@/lib/skillpath";
import { pageHead } from "@/lib/head";
import { Bar, SkillIcon, btnGhost, btnPrimary } from "@/components/app/ui";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/discover")({
  head: () => pageHead("Discover My Potential", "Answer five quick questions and get skill suggestions that fit your interests."),
  component: Discover,
});

function Discover() {
  const S = useSP();
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<Partial<Discovery>>({});
  const [editing, setEditing] = useState(false);
  const d = S.discovery;
  if (d && !editing) return <Result d={d} onEdit={() => { setAns(d); setStep(0); setEditing(true); }} />;

  const q = QUESTIONS[step]!;
  const val = ans[q.key];
  const last = step === QUESTIONS.length - 1;
  const finish = () => {
    update((s) => { s.discovery = { interest: "", style: "", goal: "", level: "", time: "", ...ans, updated: today() } as Discovery; });
    setEditing(false); toast.success("Your learning direction is ready");
  };

  return (
    <div className="mx-auto max-w-2xl animate-fade-up">
      <div className="mb-6 text-center">
        <Sparkles className="mx-auto size-8 text-primary-glow" />
        <h1 className="mt-2 text-3xl font-extrabold">Discover your potential</h1>
        <p className="mt-1 text-sm text-muted-foreground">A short reflection to suggest skills worth exploring. Guidance, not a test.</p>
      </div>
      <div className="mb-2 flex justify-between text-xs text-muted-foreground"><span>Question {step + 1} of {QUESTIONS.length}</span><span>{Math.round((step / QUESTIONS.length) * 100)}%</span></div>
      <Bar value={(step / QUESTIONS.length) * 100} className="mb-6" />
      <div key={step} className="glass glow p-6 animate-fade-up sm:p-8">
        <h2 className="text-xl font-bold">{q.q}</h2>
        <div className="mt-5 grid gap-3" role="radiogroup" aria-label={q.q}>
          {q.opts.map((o) => (
            <button key={o} role="radio" aria-checked={val === o} onClick={() => setAns((a) => ({ ...a, [q.key]: o }))}
              className={cn("rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all", val === o ? "border-primary bg-primary/20 glow" : "border-border bg-secondary/40 hover:border-primary/50")}>
              {o}
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-between gap-3">
          <button className={btnGhost} disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft className="size-4" /> Back</button>
          {last ? <button className={btnPrimary} disabled={!val} onClick={finish}>Reveal my direction <Sparkles className="size-4" /></button>
            : <button className={btnPrimary} disabled={!val} onClick={() => setStep(step + 1)}>Next <ArrowRight className="size-4" /></button>}
        </div>
      </div>
    </div>
  );
}

function Result({ d, onEdit }: { d: Discovery; onEdit: () => void }) {
  const rec = skillRecommendations(d);
  return (
    <div className="space-y-6 animate-fade-up">
      <section className="rounded-3xl bg-gradient-hero p-6 ring-1 ring-primary/30 sm:p-10">
        <div className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/75">Your learning direction</div>
        <h1 className="mt-2 text-3xl font-extrabold text-primary-foreground">A starting point built around you.</h1>
        <p className="mt-2 text-primary-foreground/80">Based on your answers: {d.interest} · {d.style} · {d.goal}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button onClick={onEdit} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-white/25"><RotateCcw className="size-4" /> Edit my answers</button>
          <Link to="/explore" className="inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-white/10">Browse all 18 skills</Link>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {rec.map((s, i) => (
          <div key={s.id} className="glass lift flex flex-col p-5">
            <div className="text-[11px] font-semibold uppercase text-muted-foreground">Suggested skill {i + 1}</div>
            <SkillIcon id={s.id} className="mt-3" />
            <h3 className="mt-3 font-bold">{s.n}</h3>
            <p className="mt-1 flex-1 text-xs text-muted-foreground">{s.ds} {TAG[s.id]}.</p>
            <Link to="/skills/$id" params={{ id: s.id }} className={`${btnPrimary} mt-4`}>Explore roadmap</Link>
          </div>
        ))}
      </div>
      <section className="glass p-6">
        <h2 className="font-bold">A simple next-step plan</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[["01", "Explore one suggested skill", "Read the roadmap and see whether the lessons interest you."], ["02", "Complete your first small lesson", "Start with the foundations. No prior experience needed."], ["03", "Make something you can show", "Use Project Lab to record your work and reflect on it."]].map(([n, t, x]) => (
            <div key={n} className="rounded-xl bg-secondary/50 p-4"><div className="text-2xl font-extrabold text-primary-glow">{n}</div><div className="mt-1 font-semibold">{t}</div><p className="text-xs text-muted-foreground">{x}</p></div>
          ))}
        </div>
      </section>
    </div>
  );
}
