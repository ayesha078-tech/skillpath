import type { ReactNode } from "react";
import {
  Globe, Terminal, Braces, Smartphone, BarChart3, ShieldCheck, Palette, PenTool, Clapperboard, Camera, Megaphone,
  PenLine, Rocket, Mic, MessagesSquare, Brain, Wallet, Timer, Sprout, Compass, Flame, Target, Hammer, Code, Flag, Crown,
  CalendarCheck, NotebookPen, Layers, ListChecks, Medal,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, [LucideIcon, string]> = {
  web: [Globe, "from-sky-400 to-indigo-500"],
  py: [Terminal, "from-amber-300 to-sky-500"],
  js: [Braces, "from-yellow-300 to-orange-500"],
  app: [Smartphone, "from-fuchsia-400 to-violet-600"],
  data: [BarChart3, "from-emerald-300 to-teal-600"],
  cyber: [ShieldCheck, "from-cyan-300 to-blue-600"],
  uiux: [Palette, "from-pink-400 to-violet-600"],
  gfx: [PenTool, "from-violet-400 to-purple-700"],
  video: [Clapperboard, "from-blue-400 to-indigo-700"],
  photo: [Camera, "from-slate-300 to-violet-600"],
  mkt: [Megaphone, "from-rose-400 to-pink-600"],
  content: [PenLine, "from-orange-300 to-rose-500"],
  biz: [Rocket, "from-indigo-400 to-fuchsia-600"],
  speak: [Mic, "from-red-400 to-purple-600"],
  comm: [MessagesSquare, "from-teal-300 to-cyan-600"],
  think: [Brain, "from-pink-300 to-fuchsia-600"],
  fin: [Wallet, "from-lime-300 to-emerald-600"],
  prod: [Timer, "from-sky-300 to-violet-600"],
};
export const BADGE_ICONS: Record<string, LucideIcon> = { Sprout, Compass, Flame, Target, Hammer, Palette, Code, Flag, Crown, CalendarCheck, NotebookPen, Layers, ListChecks, Medal };

export function SkillIcon({ id, size = "md", className }: { id: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const [Icon, grad] = ICONS[id] ?? [Globe, "from-violet-400 to-indigo-600"];
  const box = size === "lg" ? "size-20 rounded-3xl" : size === "sm" ? "size-9 rounded-xl" : "size-14 rounded-2xl";
  const ic = size === "lg" ? "size-10" : size === "sm" ? "size-4" : "size-7";
  return (
    <div className={cn("relative grid shrink-0 place-items-center bg-linear-to-br text-white shadow-lg ring-1 ring-white/20", grad, box, className)}>
      <div className="absolute inset-0 rounded-[inherit] bg-linear-to-t from-black/20 to-white/25" />
      <Icon className={cn("relative drop-shadow", ic)} strokeWidth={2} />
    </div>
  );
}

export function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-progress transition-all duration-700" style={{ width: `${value}%` }} />
    </div>
  );
}

export function Ring({ value, size = 120, label }: { value: number; size?: number; label?: string }) {
  const r = 42, c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90" width={size} height={size}>
        <defs>
          <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--cyan)" /><stop offset="1" stopColor="var(--success)" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--muted)" strokeWidth="9" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="url(#ringg)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} className="transition-all duration-700" />
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-bold">{value}%</div>
        {label && <div className="text-[11px] text-muted-foreground">{label}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function StatCard({ icon, value, label, tone = "primary" }: { icon: ReactNode; value: ReactNode; label: string; tone?: "primary" | "success" | "gold" | "cyan" }) {
  const tones = { primary: "bg-primary/20 text-primary-glow", success: "bg-success/15 text-success", gold: "bg-gold/15 text-gold", cyan: "bg-cyan/15 text-cyan" };
  return (
    <div className="glass lift flex items-center gap-3 p-4">
      <div className={cn("grid size-11 shrink-0 place-items-center rounded-xl", tones[tone])}>{icon}</div>
      <div className="min-w-0">
        <div className="text-xl font-bold leading-tight">{value}</div>
        <div className="truncate text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

export function Pill({ children, active, onClick }: { children: ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={cn("shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
        active ? "border-transparent bg-gradient-primary text-primary-foreground glow" : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground")}>
      {children}
    </button>
  );
}

export function Tag({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "success" | "gold" | "primary" }) {
  const t = { default: "bg-secondary text-secondary-foreground", success: "bg-success/15 text-success", gold: "bg-gold/15 text-gold", primary: "bg-primary/25 text-primary-foreground" };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold", t[tone])}>{children}</span>;
}

export const btn = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all disabled:opacity-50 disabled:pointer-events-none";
export const btnPrimary = cn(btn, "bg-gradient-primary text-primary-foreground glow hover:brightness-110");
export const btnGhost = cn(btn, "border border-border bg-secondary/60 hover:bg-accent");

/** Small bar chart of the current week: one bar per day, height by XP earned that day. */
export function WeekBars({ data, className }: { data: { label: string; xp: number; today?: boolean }[]; className?: string }) {
  const max = Math.max(10, ...data.map((d) => d.xp));
  return (
    <div className={cn("grid grid-cols-7 items-end gap-2", className)} role="img" aria-label={"XP this week: " + data.map((d) => `${d.label} ${d.xp}`).join(", ")}>
      {data.map((d) => (
        <div key={d.label} className="flex flex-col items-center gap-1.5">
          <span className="text-[10px] font-bold text-muted-foreground">{d.xp || ""}</span>
          <div className="flex h-24 w-full items-end overflow-hidden rounded-lg bg-muted/60">
            <div className={cn("w-full rounded-lg transition-all duration-700", d.xp ? "bg-gradient-progress" : "")} style={{ height: `${(d.xp / max) * 100}%` }} />
          </div>
          <span className={cn("text-[11px] font-semibold", d.today ? "text-primary-glow" : "text-muted-foreground")}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
export const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
