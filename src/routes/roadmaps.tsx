import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Check, Circle, PlayCircle, ArrowRight, Bookmark, ChevronDown, NotebookPen, Search } from "lucide-react";
import rocket from "@/assets/rocket.webp";
import { useSP } from "@/lib/store";
import { SK, LEVELS, sk, sp, videoUrl, lk, allKeys, inProgress, moduleLevel } from "@/lib/skillpath";
import { directVideo, useVideos, watchUrl } from "@/lib/videos";
import { addCard, saveLessonNote, setVideoLang, toggleLesson, toggleLessonSave } from "@/lib/actions";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, Pill, SkillIcon, Tag, btnGhost, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/roadmaps")({
  validateSearch: z.object({ skill: z.string().optional(), cat: z.string().optional(), lvl: z.string().optional(), saved: z.boolean().optional() }),
  head: () => pageHead("Roadmaps", "Structured learning paths for every skill, with Urdu and English videos, notes and saved lessons."),
  component: Roadmaps,
});
const CATS = ["All", ...new Set(SK.map((s) => s.c))];

function Roadmaps() {
  const S = useSP();
  const { skill, cat = "All", lvl = "All levels", saved } = Route.useSearch();
  const videos = useVideos();
  const lang = S.vl ?? "ur";
  const [closed, setClosed] = useState<number[]>([]);
  const [openNote, setOpenNote] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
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
          <button key={x.id} onClick={() => { setClosed([]); setOpenNote(null); navigate({ to: ".", search: (pr) => ({ ...pr, skill: x.id }) }); }}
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
            {next && <button className="rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-white/25" onClick={() => { setClosed([]); navigate({ to: ".", search: (pr) => ({ ...pr, lvl: undefined, saved: undefined }) }); setTimeout(() => document.getElementById(next)?.scrollIntoView({ behavior: "smooth", block: "center" }), 120); }}>Jump to next lesson</button>}
            <Link to="/skills/$id" params={{ id: s.id }} className="inline-flex items-center gap-1 rounded-xl px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-white/10">Skill details <ArrowRight className="size-4" /></Link>
          </div>
        </div>
        <img src={rocket} alt="" className="pointer-events-none absolute -right-4 -top-4 hidden w-64 mix-blend-screen sm:block animate-float" />
      </section>

      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Level">
          {["All levels", ...LEVELS].map((l) => <Pill key={l} active={lvl === l} onClick={() => navigate({ to: ".", search: (pr) => ({ ...pr, lvl: l === "All levels" ? undefined : l }) })}>{l}</Pill>)}
          <Pill active={!!saved} onClick={() => navigate({ to: ".", search: (pr) => ({ ...pr, saved: saved ? undefined : true }) })}><Bookmark className="mr-1 inline size-3" />Saved lessons</Pill>
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Video language">
          <span className="text-xs text-muted-foreground">Videos in</span>
          <Pill active={lang === "ur"} onClick={() => setVideoLang("ur")}>Urdu</Pill>
          <Pill active={lang === "en"} onClick={() => setVideoLang("en")}>English</Pill>
        </div>
      </div>

      <ol className="relative space-y-6 before:absolute before:bottom-4 before:left-[19px] before:top-4 before:w-0.5 before:bg-linear-to-b before:from-primary before:to-muted">
        {s.p.map((m, mi) => {
          const level = moduleLevel(s, mi);
          if (lvl !== "All levels" && level !== lvl) return null;
          const lessons = m.l.map((l, li) => ({ l, k: lk(s.id, mi, li) })).filter((x) => !saved || S.lbm?.[x.k]);
          if (saved && !lessons.length) return null;
          const done = m.l.filter((_, li) => S.les[lk(s.id, mi, li)]).length;
          const all = done === m.l.length;
          const shut = closed.includes(mi);
          return (
            <li key={m.n} className="relative pl-14">
              <span className={cn("absolute left-0 top-0 grid size-10 place-items-center rounded-full font-bold ring-4 ring-background", all ? "bg-success text-background" : done ? "bg-gradient-primary text-primary-foreground glow" : "bg-muted text-muted-foreground")}>
                {all ? <Check className="size-5" /> : mi + 1}
              </span>
              <div className="glass p-5">
                <button type="button" aria-expanded={!shut} onClick={() => setClosed(shut ? closed.filter((x) => x !== mi) : [...closed, mi])}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-left">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold">Stage {mi + 1} · {m.n}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Tag tone={level === "Beginner" ? "success" : level === "Intermediate" ? "gold" : "primary"}>{level}</Tag>
                      <span className={cn("text-xs", all ? "text-success" : done ? "text-primary-glow" : "text-muted-foreground")}>{all ? "Complete" : done ? "In progress" : "Upcoming"} · {done}/{m.l.length}</span>
                    </div>
                  </div>
                  <ChevronDown className={cn("size-5 text-muted-foreground transition-transform", shut && "-rotate-90")} />
                </button>
                {!shut && <Bar value={(done / m.l.length) * 100} className="mt-3 h-1.5" />}
                {!shut && (
                <ul className="mt-2 divide-y divide-border">
                  {lessons.map(({ l, k }) => {
                    const on = !!S.les[k];
                    const v = directVideo(videos, k, lang);
                    const marked = !!S.lbm?.[k];
                    const note = S.notes?.[k] ?? "";
                    return (
                      <li key={k} id={k} className="py-2.5">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                          <label className="flex min-w-0 cursor-pointer items-center gap-3">
                            <input type="checkbox" className="peer sr-only" checked={on} onChange={(e) => toggleLesson(k, e.target.checked)} />
                            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring", on ? "border-success bg-success text-background" : "border-muted-foreground/40")}>
                              {on ? <Check className="size-3.5" /> : <Circle className="size-0" />}
                            </span>
                            <span className={cn("text-sm", on && "text-muted-foreground line-through")}>{l}</span>
                          </label>
                          <div className="flex shrink-0 items-center gap-1">
                            <a href={v ? watchUrl(v[0]) : videoUrl(s, l, lang)} target="_blank" rel="noreferrer"
                              title={v ? `${v[1]} · ${v[2]} · ${v[3]}` : `Search YouTube for a ${lang === "ur" ? "Urdu" : "English"} video`}
                              aria-label={v ? `Watch video for ${l}` : `Search YouTube for ${l}`}
                              className={cn("inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold", v ? "bg-destructive/15 text-destructive hover:bg-destructive/25" : "bg-secondary text-muted-foreground hover:text-foreground")}>
                              {v ? <PlayCircle className="size-3.5" /> : <Search className="size-3.5" />} <span className="hidden sm:inline">{v ? "Watch" : "Search"}</span>
                            </a>
                            <button type="button" aria-label={marked ? `Remove ${l} from saved lessons` : `Save lesson ${l}`} aria-pressed={marked} onClick={() => toggleLessonSave(k)}
                              className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground">
                              <Bookmark className={cn("size-4", marked && "fill-gold text-gold")} />
                            </button>
                            <button type="button" aria-label={`Notes for ${l}`} aria-expanded={openNote === k} onClick={() => { setOpenNote(openNote === k ? null : k); setDraft(note); }}
                              className={cn("grid size-8 place-items-center rounded-lg hover:bg-secondary", note ? "text-cyan" : "text-muted-foreground hover:text-foreground")}>
                              <NotebookPen className="size-4" />
                            </button>
                          </div>
                        </div>
                        {v && <p className="ml-9 mt-1 truncate text-[11px] text-muted-foreground">{v[1]} · {v[2]} · {v[3]}</p>}
                        {openNote === k && (
                          <div className="ml-9 mt-2 animate-fade-up">
                            <label htmlFor={`note-${k}`} className="sr-only">Your notes for {l}</label>
                            <textarea id={`note-${k}`} rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write what you learned in your own words..."
                              className="w-full rounded-xl border border-border bg-secondary/40 p-3 text-sm outline-hidden focus:border-primary" />
                            <div className="mt-2 flex flex-wrap gap-2">
                              <button type="button" className={btnPrimary} onClick={() => { saveLessonNote(k, draft); toast.success(draft.trim() ? "Note saved" : "Note removed"); setOpenNote(null); }}>Save note</button>
                              <button type="button" className={btnGhost} disabled={!draft.trim()} onClick={() => { saveLessonNote(k, draft); if (addCard(s.id, l, draft)) setOpenNote(null); }}>Save and make flashcard</button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-5 text-xs text-muted-foreground">Video buttons open one YouTube video chosen from YouTube's search results for that lesson. Where no video in your language was found, the button opens a YouTube search instead. Review a channel before following it.</p>
      </>)}
    </div>
  );
}
