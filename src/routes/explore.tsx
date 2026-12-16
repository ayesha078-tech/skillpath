import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowRight, Search, Bookmark, SearchX } from "lucide-react";
import { useSP } from "@/lib/store";
import { SK, TAG, allKeys, sp } from "@/lib/skillpath";
import { toggleSave } from "@/lib/actions";
import { cn } from "@/lib/utils";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, Pill, SkillIcon, Tag, btnGhost } from "@/components/app/ui";

const schema = z.object({ q: z.string().optional(), cat: z.string().optional(), lvl: z.string().optional(), saved: z.boolean().optional() });

export const Route = createFileRoute("/explore")({
  validateSearch: schema,
  head: () => pageHead("Explore Skills", "Discover 18 skills across technology, design, business, communication and life."),
  component: Explore,
});

const CATS = ["All", ...new Set(SK.map((s) => s.c))];
const LVLS = ["All levels", ...new Set(SK.map((s) => s.d))];

function Explore() {
  const S = useSP();
  const { q = "", cat = "All", lvl = "All levels", saved } = Route.useSearch();
  const navigate = Route.useNavigate();
  const needle = q.toLowerCase();
  const list = SK.filter((s) => (cat === "All" || s.c === cat) && (lvl === "All levels" || s.d === lvl) && (!saved || S.bm[s.id]) &&
    (s.n + " " + s.ds + " " + s.c + " " + s.p.map((m) => m.n + " " + m.l.join(" ")).join(" ")).toLowerCase().includes(needle));

  return (
    <div className="animate-fade-up">
      <PageHeader title="Explore Skills" sub={`Discover ${SK.length} amazing skills and start your journey!`} />
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input value={q} onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
          placeholder="Search for a skill or lesson..." aria-label="Search for a skill"
          className="glass w-full py-3.5 pl-11 pr-4 text-sm outline-hidden focus:border-primary" />
      </div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {CATS.map((c) => <Pill key={c} active={cat === c} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, cat: c === "All" ? undefined : c }) })}>{c}</Pill>)}
        <Pill active={!!saved} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, saved: saved ? undefined : true }) })}><Bookmark className="mr-1 inline size-3" />Saved</Pill>
      </div>
      <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {LVLS.map((l) => <Pill key={l} active={lvl === l} onClick={() => navigate({ to: ".", search: (p) => ({ ...p, lvl: l === "All levels" ? undefined : l }) })}>{l}</Pill>)}
        </div>
        <span className="text-xs text-muted-foreground">{list.length} of {SK.length} skills</span>
      </div>
      {list.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {list.map((s) => {
            const p = sp(S, s);
            return (
              <Link key={s.id} to="/skills/$id" params={{ id: s.id }} className="glass lift group flex flex-col p-5">
                <div className="flex items-start justify-between"><SkillIcon id={s.id} />
                  <button type="button" aria-label={S.bm[s.id] ? `Remove ${s.n} from saved` : `Save ${s.n}`} aria-pressed={!!S.bm[s.id]}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSave(s.id); }}
                    className="-mr-2 -mt-2 grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground">
                    <Bookmark className={cn("size-4", S.bm[s.id] && "fill-gold text-gold")} />
                  </button>
                </div>
                <h3 className="mt-4 font-bold leading-tight">{s.n}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{TAG[s.id]}</p>
                <div className="mt-3 flex flex-wrap gap-1.5"><Tag tone={s.d === "Beginner" ? "success" : "gold"}>{s.d}</Tag><Tag>{s.t}</Tag><Tag>{allKeys(s).length} lessons</Tag></div>
                <div className="mt-auto pt-4">
                  {p > 0 ? <div className="flex items-center gap-2"><Bar value={p} className="h-1.5" /><span className="text-[11px] font-bold">{p}%</span></div>
                    : <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-glow">Start <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" /></span>}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="glass p-10 text-center">
          <SearchX className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-3 font-bold">No skills match that search</h2>
          <button className={`${btnGhost} mt-4`} onClick={() => navigate({ to: ".", search: {} })}>Clear filters</button>
        </div>
      )}
    </div>
  );
}
