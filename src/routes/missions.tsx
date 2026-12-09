import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Clock, Star } from "lucide-react";
import gift from "@/assets/gift.webp";
import { useSP } from "@/lib/store";
import { MS, today } from "@/lib/skillpath";
import { completeMission } from "@/lib/actions";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, Pill, Tag } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/missions")({
  head: () => pageHead("Daily Missions", "Complete practical missions, earn XP and keep your learning streak alive."),
  component: Missions,
});
const CATS = ["All", ...new Set(MS.map((m) => m.c))];

function Missions() {
  const S = useSP();
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<string | null>(null);
  const tm = MS[new Date().getDate() % MS.length]!;
  const doneCount = MS.filter((m) => S.mis[m.id]).length;
  const doneToday = Object.values(S.mis).filter((d) => d === today()).length;
  const now = new Date(); const mid = new Date(now); mid.setHours(24, 0, 0, 0);
  const left = Math.max(0, mid.getTime() - now.getTime());
  const list = MS.filter((m) => cat === "All" || m.c === cat);

  return (
    <div className="animate-fade-up">
      <PageHeader title="Daily Missions" sub="Complete missions, earn XP and grow faster!"
        right={<div className="text-right text-xs text-muted-foreground">Resets in<div className="text-base font-bold text-gold">{Math.floor(left / 3.6e6)}h {Math.floor((left % 3.6e6) / 6e4)}m</div></div>} />
      <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-primary p-6 glow">
        <div className="relative z-10 max-w-md">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/80">Today's mission</div>
          <h2 className="mt-1 text-2xl font-extrabold text-primary-foreground">{tm.n}</h2>
          <p className="mt-1 text-sm text-primary-foreground/80">{tm.s.join(" · ")}</p>
          <div className="mt-4 flex items-center gap-3">
            <button disabled={!!S.mis[tm.id]} onClick={() => completeMission(tm.id)} className="rounded-xl bg-white/20 px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-white/30 disabled:opacity-70">
              {S.mis[tm.id] ? "Completed ✓" : "Mark completed"}
            </button>
            <span className="text-lg font-extrabold text-gold">+20 XP</span>
          </div>
        </div>
        <img src={gift} alt="" className="pointer-events-none absolute -bottom-6 right-2 w-40 mix-blend-screen sm:w-56 animate-float" />
      </section>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="glass p-4"><div className="text-xs text-muted-foreground">All missions</div><div className="mt-1 flex items-center gap-3"><Bar value={(doneCount / MS.length) * 100} /><b className="text-sm">{doneCount}/{MS.length}</b></div></div>
        <div className="glass flex items-center gap-3 p-4"><Star className="size-6 fill-gold text-gold" /><div className="text-sm"><b>{doneToday}</b> completed today · <span className="text-muted-foreground">any mission keeps your streak alive</span></div></div>
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">{CATS.map((c) => <Pill key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Pill>)}</div>
      <div className="glass divide-y divide-border">
        {list.map((m) => {
          const done = !!S.mis[m.id];
          return (
            <div key={m.id} className="p-4">
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <button aria-label={done ? "Completed" : `Complete ${m.n}`} disabled={done} onClick={() => completeMission(m.id)}
                  className={cn("grid size-8 place-items-center rounded-full border-2 transition-colors", done ? "border-success bg-success text-background" : "border-primary/50 hover:bg-primary/20")}>
                  {done && <Check className="size-4" />}
                </button>
                <button className="min-w-0 text-left" onClick={() => setOpen(open === m.id ? null : m.id)}>
                  <div className={cn("truncate font-semibold", done && "text-muted-foreground line-through")}>{m.n}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground"><Tag>{m.c}</Tag><Tag tone={m.d === "Easy" ? "success" : "gold"}>{m.d}</Tag><span className="inline-flex items-center gap-1"><Clock className="size-3" />{m.t} min</span></div>
                </button>
                <span className="text-sm font-bold text-gold">{done ? S.mis[m.id] : "+20 XP"}</span>
              </div>
              {open === m.id && <ol className="ml-11 mt-3 list-decimal space-y-1 pl-4 text-sm text-muted-foreground animate-fade-up">{m.s.map((x) => <li key={x}>{x}</li>)}</ol>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
