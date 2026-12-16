import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Bookmark, Check, Layers, NotebookPen, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useSP } from "@/lib/store";
import { SK, sk, type Card } from "@/lib/skillpath";
import { addCard, removeCard, reviewCard, saveLessonNote, toggleLessonSave } from "@/lib/actions";
import { pageHead } from "@/lib/head";
import { PageHeader, Pill, SkillIcon, StatCard, Tag, btnGhost, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/review")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => pageHead("Notes & Flashcards", "Your saved lessons, lesson notes and revision flashcards in one place."),
  component: Review,
});

const TABS = [["cards", "Flashcards"], ["notes", "Notes"], ["saved", "Saved lessons"]] as const;
const inp = "w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm outline-hidden focus:border-primary";
/** A card counts as mastered after three "Got it" answers in a row. */
const MASTERED = 3;

function lessonOf(key: string) {
  const [id, mi, li] = key.split(":");
  const s = sk(id ?? "");
  return { s, name: s?.p[Number(mi)]?.l[Number(li)] ?? "Lesson" };
}

function Review() {
  const S = useSP();
  const { tab = "cards" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const cards = S.cards ?? [];
  const notes = Object.entries(S.notes ?? {});
  const saved = Object.keys(S.lbm ?? {});

  return (
    <div className="animate-fade-up">
      <PageHeader title="Notes & Flashcards" sub="Revise what you learned with your own notes and cards." />
      <div className="mb-5 grid grid-cols-3 gap-3">
        <StatCard icon={<Layers className="size-5" />} value={cards.length} label="Flashcards" />
        <StatCard icon={<NotebookPen className="size-5" />} value={notes.length} label="Lesson notes" tone="cyan" />
        <StatCard icon={<Bookmark className="size-5" />} value={saved.length} label="Saved lessons" tone="gold" />
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {TABS.map(([k, l]) => <Pill key={k} active={tab === k} onClick={() => navigate({ to: ".", search: { tab: k } })}>{l}</Pill>)}
      </div>

      {tab === "notes" ? <Notes entries={notes} /> : tab === "saved" ? <Saved keys={saved} /> : <Cards cards={cards} />}
    </div>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="glass p-10 text-center">
      <h2 className="font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      <Link to="/roadmaps" className={`${btnPrimary} mt-4`}>Open roadmaps</Link>
    </div>
  );
}

function Saved({ keys }: { keys: string[] }) {
  if (!keys.length) return <Empty title="No saved lessons yet" text="Tap the bookmark next to any lesson in a roadmap to keep it here." />;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {keys.map((k) => {
        const { s, name } = lessonOf(k);
        return (
          <li key={k} className="glass grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4">
            <SkillIcon id={s?.id ?? ""} size="sm" />
            <Link to="/roadmaps" search={{ skill: s?.id }} className="min-w-0">
              <div className="truncate text-sm font-semibold">{name}</div>
              <div className="truncate text-[11px] text-muted-foreground">{s?.n}</div>
            </Link>
            <button type="button" aria-label={`Remove ${name} from saved lessons`} onClick={() => toggleLessonSave(k)} className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-destructive"><Trash2 className="size-4" /></button>
          </li>
        );
      })}
    </ul>
  );
}

function Notes({ entries }: { entries: [string, string][] }) {
  const [edit, setEdit] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  if (!entries.length) return <Empty title="No notes yet" text="Tap the notes button next to any lesson in a roadmap to write one." />;
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {entries.map(([k, text]) => {
        const { s, name } = lessonOf(k);
        return (
          <li key={k} className="glass p-5">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <SkillIcon id={s?.id ?? ""} size="sm" />
              <div className="min-w-0"><div className="truncate text-sm font-bold">{name}</div><div className="truncate text-[11px] text-muted-foreground">{s?.n}</div></div>
            </div>
            {edit === k ? (
              <>
                <label htmlFor={`edit-${k}`} className="sr-only">Edit note for {name}</label>
                <textarea id={`edit-${k}`} rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} className={cn(inp, "mt-3")} />
                <div className="mt-2 flex gap-2">
                  <button type="button" className={btnPrimary} onClick={() => { saveLessonNote(k, draft); setEdit(null); toast.success("Note saved"); }}>Save</button>
                  <button type="button" className={btnGhost} onClick={() => setEdit(null)}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-3 whitespace-pre-wrap text-sm">{text}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={btnGhost} onClick={() => { setEdit(k); setDraft(text); }}>Edit</button>
                  <button type="button" className={btnGhost} onClick={() => addCard(s?.id ?? "", name, text)}>Make flashcard</button>
                  <button type="button" className={cn(btnGhost, "text-destructive")} onClick={() => { saveLessonNote(k, ""); toast("Note deleted"); }}>Delete</button>
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Cards({ cards }: { cards: Card[] }) {
  const [skill, setSkill] = useState(SK[0]?.id ?? "");
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [study, setStudy] = useState<string[] | null>(null);
  const [flipped, setFlipped] = useState(false);

  const shown = cards.filter((c) => filter === "all" || c.skill === filter);
  const mastered = cards.filter((c) => (c.ok ?? 0) >= MASTERED).length;
  const skillsWithCards = SK.filter((s) => cards.some((c) => c.skill === s.id));
  const current = study ? cards.find((c) => c.id === study[0]) : undefined;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim() || !a.trim()) { setError("Write both the question and the answer."); return; }
    setError("");
    if (addCard(skill, q, a)) { setQ(""); setA(""); }
  };
  // Cards the learner knows least come first.
  const start = () => { setStudy([...shown].sort((x, y) => (x.ok ?? 0) - (y.ok ?? 0)).map((c) => c.id)); setFlipped(false); };
  const answer = (known: boolean) => {
    if (!study || !current) return;
    reviewCard(current.id, known);
    const rest = study.slice(1);
    setStudy(known ? rest : [...rest, current.id]);
    setFlipped(false);
  };

  if (study) {
    return (
      <section className="mx-auto max-w-xl">
        <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <span className="text-sm text-muted-foreground">{current ? `${study.length} card${study.length === 1 ? "" : "s"} left` : "Session finished"}</span>
          <button type="button" className={btnGhost} onClick={() => setStudy(null)}>End session</button>
        </div>
        {current ? (
          <>
            <button type="button" onClick={() => setFlipped(!flipped)} aria-label={flipped ? "Show question" : "Show answer"}
              className="glass glow grid min-h-64 w-full place-items-center p-8 text-center">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{flipped ? "Answer" : "Question"} · {sk(current.skill)?.n}</div>
                <div className="mt-3 whitespace-pre-wrap text-xl font-bold">{flipped ? current.a : current.q}</div>
                {!flipped && <div className="mt-4 text-xs text-primary-glow">Tap to show the answer</div>}
              </div>
            </button>
            {flipped && (
              <div className="mt-4 grid grid-cols-2 gap-3 animate-fade-up">
                <button type="button" className={cn(btnGhost, "justify-center")} onClick={() => answer(false)}><RotateCcw className="size-4" /> Again</button>
                <button type="button" className={cn(btnPrimary, "justify-center")} onClick={() => answer(true)}><Check className="size-4" /> Got it</button>
              </div>
            )}
          </>
        ) : (
          <div className="glass p-10 text-center">
            <h2 className="text-xl font-bold">You went through every card</h2>
            <p className="mt-1 text-sm text-muted-foreground">{mastered} of {cards.length} cards mastered.</p>
            <button type="button" className={`${btnPrimary} mt-4`} onClick={() => setStudy(null)}>Back to my cards</button>
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <form onSubmit={submit} className="glass h-fit p-5" noValidate>
        <h2 className="font-bold">New flashcard</h2>
        <label htmlFor="card-skill" className="mb-1.5 mt-4 block text-xs font-semibold text-muted-foreground">Skill</label>
        <select id="card-skill" value={skill} onChange={(e) => setSkill(e.target.value)} className={inp}>{SK.map((s) => <option key={s.id} value={s.id}>{s.n}</option>)}</select>
        <label htmlFor="card-q" className="mb-1.5 mt-4 block text-xs font-semibold text-muted-foreground">Question (front)</label>
        <input id="card-q" value={q} onChange={(e) => setQ(e.target.value)} maxLength={300} placeholder="e.g. What does CSS Flexbox do?" className={inp} />
        <label htmlFor="card-a" className="mb-1.5 mt-4 block text-xs font-semibold text-muted-foreground">Answer (back)</label>
        <textarea id="card-a" rows={4} value={a} onChange={(e) => setA(e.target.value)} maxLength={1000} placeholder="Write the answer in your own words" className={inp} />
        {error && <p role="alert" className="mt-2 text-xs font-medium text-destructive">{error}</p>}
        <button type="submit" className={cn(btnPrimary, "mt-4 w-full justify-center")}>Add flashcard</button>
      </form>

      <section className="min-w-0">
        <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <Pill active={filter === "all"} onClick={() => setFilter("all")}>All · {cards.length}</Pill>
            {skillsWithCards.map((s) => <Pill key={s.id} active={filter === s.id} onClick={() => setFilter(s.id)}>{s.n}</Pill>)}
          </div>
          <button type="button" className={btnPrimary} disabled={!shown.length} onClick={start}>Study {shown.length} card{shown.length === 1 ? "" : "s"}</button>
        </div>
        {shown.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {shown.map((c) => (
              <li key={c.id} className="glass lift flex flex-col p-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <div className="min-w-0 text-sm font-bold">{c.q}</div>
                  <button type="button" aria-label={`Delete flashcard: ${c.q}`} onClick={() => removeCard(c.id)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-destructive"><Trash2 className="size-4" /></button>
                </div>
                <p className="mt-2 line-clamp-3 flex-1 whitespace-pre-wrap text-sm text-muted-foreground">{c.a}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Tag>{sk(c.skill)?.n ?? "General"}</Tag>
                  {(c.ok ?? 0) >= MASTERED ? <Tag tone="success">Mastered</Tag> : c.seen ? <Tag tone="gold">Reviewed {c.seen}</Tag> : <Tag>New</Tag>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="glass p-10 text-center"><Layers className="mx-auto size-10 text-muted-foreground" /><h2 className="mt-3 font-bold">No flashcards yet</h2><p className="mt-1 text-sm text-muted-foreground">Add your first card with the form, or turn a lesson note into a card.</p></div>
        )}
      </section>
    </div>
  );
}
