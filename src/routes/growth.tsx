import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar as RBar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen, Clock, FolderCheck, Target, Flame } from "lucide-react";
import { useSP } from "@/lib/store";
import { SK, level, sp, stat, SHORT } from "@/lib/skillpath";
import { xpHistory } from "@/lib/history";
import { pageHead } from "@/lib/head";
import { Bar, PageHeader, Ring, StatCard } from "@/components/app/ui";

export const Route = createFileRoute("/growth")({
  head: () => pageHead("Growth Report", "Charts of your XP history, lessons, missions and project progress."),
  component: Growth,
});

const tip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" } };

function Growth() {
  const S = useSP();
  const s = stat(S);
  const hist = xpHistory(S);
  const skills = SK.filter((k) => sp(S, k) > 0).sort((a, b) => sp(S, b) - sp(S, a)).map((k) => ({ name: SHORT[k.id] ?? k.n.split(" ")[0], p: sp(S, k) }));
  const overall = Math.round(SK.reduce((a, k) => a + sp(S, k), 0) / SK.length);
  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title="Growth Report" sub="A snapshot of the learning activity saved on this device." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard icon={<BookOpen className="size-5" />} value={s.les} label="Lessons completed" />
        <StatCard icon={<Target className="size-5" />} value={s.mis} label="Missions completed" tone="cyan" />
        <StatCard icon={<FolderCheck className="size-5" />} value={s.pr} label="Projects completed" tone="success" />
        <StatCard icon={<Clock className="size-5" />} value={`${s.hrs}h`} label="Learning time" tone="gold" />
        <StatCard icon={<Flame className="size-5" />} value={s.st} label="Day streak" tone="gold" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="glass min-w-0 p-5">
          <div className="mb-4 flex items-end justify-between"><h2 className="font-bold">XP history · last 14 days</h2><span className="text-xs text-muted-foreground">{hist.reduce((a, d) => a + d.xp, 0)} XP</span></div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hist} margin={{ left: -20, right: 8 }}>
                <defs><linearGradient id="xpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--primary-glow)" stopOpacity={0.6} /><stop offset="1" stopColor="var(--primary-glow)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} interval={2} />
                <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...tip} />
                <Area type="monotone" dataKey="xp" stroke="var(--primary-glow)" strokeWidth={3} fill="url(#xpg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="glass flex flex-col items-center p-5 text-center">
          <h2 className="mb-3 self-start font-bold">Overall progress</h2>
          <Ring value={overall} size={150} label="of all skills" />
          <div className="mt-4 w-full text-left text-xs text-muted-foreground">Level {level(s.xp)} · {s.xp % 100}/100 XP to next</div>
          <Bar value={s.xp % 100} className="mt-1.5" />
        </section>
      </div>
      <section className="glass p-5">
        <h2 className="mb-4 font-bold">Skill progress</h2>
        {skills.length ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skills} margin={{ left: -20 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} cursor={{ fill: "var(--accent)", opacity: 0.3 }} />
                <RBar dataKey="p" name="Progress %" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="py-8 text-center text-sm text-muted-foreground">Your first completed lesson will appear here.</p>}
      </section>
      <p className="text-xs text-muted-foreground">This report uses activity recorded in SkillPath. It does not measure ability or guarantee career outcomes.</p>
    </div>
  );
}
