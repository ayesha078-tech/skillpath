import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Clock, Layers, PlayCircle, Search, Signal } from "lucide-react";
import laptop from "@/assets/laptop.webp";
import { useSP } from "@/lib/store";
import { SP_PROJECTS, TAG, allKeys, lk, moduleLevel, sk, sp, videoUrl } from "@/lib/skillpath";
import { directVideo, useVideos, watchUrl } from "@/lib/videos";
import { markSeen, setVideoLang, toggleSave } from "@/lib/actions";
import { Pill, Ring, SkillIcon, Tag, btnGhost, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/skills/$id")({
  loader: ({ params }) => { const s = sk(params.id); if (!s) throw notFound(); return { name: s.n, ds: s.ds }; },
  head: ({ loaderData }) => loaderData ? {
    meta: [
      { title: `${loaderData.name} — SkillPath` }, { name: "description", content: loaderData.ds },
      { property: "og:title", content: `${loaderData.name} — SkillPath` }, { property: "og:description", content: loaderData.ds },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  } : { meta: [{ title: "Skill — SkillPath" }, { name: "robots", content: "noindex" }] },
  component: SkillDetail,
  notFoundComponent: () => (
    <div className="glass p-10 text-center"><h1 className="text-xl font-bold">This skill could not be found</h1><Link to="/explore" className={`${btnPrimary} mt-4`}>Back to skills</Link></div>
  ),
  errorComponent: () => <div className="glass p-10 text-center">Something went wrong loading this skill.</div>,
});

const TABS = ["Overview", "Roadmap", "Videos", "Project"] as const;

function SkillDetail() {
  const { id } = Route.useParams();
  const s = sk(id)!;
  const S = useSP();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  useEffect(() => { markSeen(id); }, [id]);
  const videos = useVideos();
  const lang = S.vl ?? "ur";
  const p = sp(S, s);
  const total = allKeys(s).length;
  const proj = SP_PROJECTS[s.id] ?? {};

  return (
    <div className="space-y-6 animate-fade-up">
      <Link to="/explore" className={btnGhost}><ArrowLeft className="size-4" /> Back to Explore</Link>
      <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-6 ring-1 ring-primary/30 sm:p-10">
        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-4"><SkillIcon id={s.id} size="lg" />
            <div className="min-w-0"><h1 className="text-2xl font-extrabold text-primary-foreground sm:text-4xl">{s.n}</h1><p className="text-primary-foreground/80">{TAG[s.id]}</p></div>
          </div>
          <p className="mt-4 text-primary-foreground/85">{s.ds}</p>
          <div className="mt-4 flex flex-wrap gap-2"><Tag tone="primary">{s.c}</Tag><Tag tone="primary">{s.d}</Tag><Tag tone="primary">{s.t}</Tag></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/roadmaps" search={{ skill: s.id }} className={btnPrimary}>{p ? "Continue Learning" : "Start Learning"} <ArrowRight className="size-4" /></Link>
            <button onClick={() => toggleSave(s.id)} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-white/20">
              <Bookmark className={cn("size-4", S.bm[s.id] && "fill-gold text-gold")} /> {S.bm[s.id] ? "Saved" : "Save skill"}
            </button>
          </div>
        </div>
        <img src={laptop} alt="" className="pointer-events-none absolute -right-6 bottom-0 hidden w-[44%] max-w-md mix-blend-screen md:block animate-float" />
      </section>

      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-secondary/40 p-1">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("flex-1 rounded-xl px-4 py-2 text-sm font-semibold", tab === t ? "bg-gradient-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{t}</button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="glass min-w-0 p-6">
          {tab === "Overview" && (
            <>
              <h2 className="text-lg font-bold">What you'll learn</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {s.p.map((m) => <li key={m.n} className="flex gap-2 text-sm"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /><span><b>{m.n}</b> <span className="text-muted-foreground">· {m.l.slice(0, 3).join(", ")}</span></span></li>)}
              </ul>
              <div className="mt-6 grid grid-cols-3 gap-3">
                <Fact icon={<Clock className="size-4" />} k="Duration" v={s.t} />
                <Fact icon={<Signal className="size-4" />} k="Level" v={s.d} />
                <Fact icon={<Layers className="size-4" />} k="Lessons" v={String(total)} />
              </div>
            </>
          )}
          {tab === "Roadmap" && (
            <ol className="relative space-y-4 border-l border-primary/40 pl-6">
              {s.p.map((m, mi) => {
                const done = m.l.filter((_, li) => S.les[`${s.id}:${mi}:${li}`]).length;
                return (
                  <li key={m.n} className="relative">
                    <span className={cn("absolute -left-[33px] top-0.5 grid size-5 place-items-center rounded-full ring-4 ring-background", done === m.l.length ? "bg-success" : done ? "bg-primary" : "bg-muted")} />
                    <div className="flex flex-wrap items-center gap-2 font-bold">Stage {mi + 1} · {m.n} <Tag tone={moduleLevel(s, mi) === "Beginner" ? "success" : moduleLevel(s, mi) === "Intermediate" ? "gold" : "primary"}>{moduleLevel(s, mi)}</Tag></div>
                    <div className="text-xs text-muted-foreground">{done}/{m.l.length} lessons complete</div>
                  </li>
                );
              })}
              <Link to="/roadmaps" search={{ skill: s.id }} className={`${btnPrimary} mt-2`}>Open full roadmap</Link>
            </ol>
          )}
          {tab === "Videos" && (
            <>
              <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <h2 className="text-lg font-bold">Lesson videos</h2>
                <div className="flex gap-2" role="group" aria-label="Video language">
                  <Pill active={lang === "ur"} onClick={() => setVideoLang("ur")}>Urdu</Pill>
                  <Pill active={lang === "en"} onClick={() => setVideoLang("en")}>English</Pill>
                </div>
              </div>
              {s.p.map((m, mi) => (
                <div key={m.n} className="mb-5">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold">{m.n} <Tag>{moduleLevel(s, mi)}</Tag></div>
                  <ul className="space-y-1.5">
                    {m.l.map((l, li) => {
                      const v = directVideo(videos, lk(s.id, mi, li), lang);
                      return (
                        <li key={l}>
                          <a href={v ? watchUrl(v[0]) : videoUrl(s, l, lang)} target="_blank" rel="noreferrer" className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-secondary/40 p-2.5 hover:bg-secondary">
                            {v ? <PlayCircle className="size-5 text-destructive" /> : <Search className="size-5 text-muted-foreground" />}
                            <span className="min-w-0"><span className="block truncate text-sm font-medium">{l}</span><span className="block truncate text-[11px] text-muted-foreground">{v ? `${v[1]} · ${v[2]}` : "No direct video found — opens a YouTube search"}</span></span>
                            <span className="text-[11px] text-muted-foreground">{v?.[3]}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </>
          )}
          {tab === "Project" && (
            <>
              <h2 className="text-lg font-bold">{s.proj}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{proj.task}</p>
              <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">{(proj.steps ?? []).map((x) => <li key={x}>{x}</li>)}</ol>
              <Link to="/lab" search={{ skill: s.id }} className={`${btnPrimary} mt-5`}>Open in Project Lab</Link>
            </>
          )}
        </div>
        <aside className="glass flex flex-col items-center p-6 text-center">
          <div className="mb-3 self-start text-sm font-bold">Skill Progress</div>
          <Ring value={p} size={140} label={p === 100 ? "Completed" : p ? "In progress" : "Not started"} />
          <p className="mt-4 text-xs text-muted-foreground">Lessons link to a YouTube video in Urdu or English, picked from YouTube's search results. Review a tutorial's channel before following it.</p>
        </aside>
      </div>
    </div>
  );
}
function Fact({ icon, k, v }: { icon: React.ReactNode; k: string; v: string }) {
  return <div className="rounded-xl bg-secondary/60 p-3"><div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">{icon}{k}</div><div className="mt-1 font-bold">{v}</div></div>;
}
