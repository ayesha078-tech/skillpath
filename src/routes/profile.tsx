import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame, LogOut, Pencil, Star, Trophy, Layers, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useSP, update } from "@/lib/store";
import { deleteAccount, logout, useAccount } from "@/lib/auth";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { AC, INTERESTS, SK, heroKind, level, sp, stat, sk, type Profile as ProfileData } from "@/lib/skillpath";
import { xpHistory } from "@/lib/history";
import { pageHead } from "@/lib/head";
import { BADGE_ICONS, PageHeader, SkillIcon, Tag, btnGhost, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("Your Profile", "Manage your SkillPath profile and track your learning."),
  component: Profile,
});
const LEVELS = ["Middle school", "High school", "College / University", "Self-learner"];

function Profile() {
  const S = useSP();
  const s = stat(S);
  const p: ProfileData = S.p ?? { name: "", level: "High school", interests: [], goal: "", target: 20 };
  const account = useAccount();
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState(p);
  useEffect(() => { if (!edit) setF(S.p ?? p); }, [S.p, edit]); // eslint-disable-line react-hooks/exhaustive-deps
  const hist = xpHistory(S, 14);
  const max = Math.max(10, ...hist.map((h) => h.xp));
  const pts = hist.map((h, i) => `${(i / (hist.length - 1)) * 100},${40 - (h.xp / max) * 36}`).join(" ");
  const active = SK.filter((k) => sp(S, k) > 0 || S.bm[k.id]);
  const recent = Object.entries(S.les).sort((a, b) => b[1].localeCompare(a[1])).slice(0, 4);

  const save = () => { update((st) => { st.p = { ...f, name: f.name.trim() || "Learner", target: Number(f.target) || 20 }; }, false); setEdit(false); toast.success("Profile saved"); };

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title="Your Profile" sub="Manage your profile and track your progress." />
      <section className="glass glow p-6">
        <div className="grid items-center gap-5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <div className="grid size-20 place-items-center rounded-full bg-gradient-primary text-3xl font-extrabold text-primary-foreground glow">{(p.name || "L").charAt(0).toUpperCase()}</div>
          <div className="min-w-0"><h2 className="truncate text-2xl font-bold">{p.name || "Learner"}</h2><p className="text-sm text-muted-foreground">SkillPath Learner · {p.level} · Level {level(s.xp)}</p>{p.goal && <p className="mt-1 text-sm">{p.goal}</p>}</div>
          <button className={btnPrimary} onClick={() => setEdit(!edit)}><Pencil className="size-4" /> {edit ? "Close" : "Edit Profile"}</button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[[<Star key="a" className="size-5 fill-gold text-gold" />, s.xp.toLocaleString(), "Total XP"], [<Layers key="b" className="size-5 text-cyan" />, active.length, "Skills"], [<Trophy key="c" className="size-5 text-gold" />, Object.keys(S.ach ?? {}).length, "Badges"], [<Flame key="d" className="size-5 text-destructive" />, s.st, "Day streak"]].map(([i, v, l]) => (
            <div key={String(l)} className="rounded-xl bg-secondary/50 p-4 text-center"><div className="flex items-center justify-center gap-2 text-xl font-bold">{i}{v}</div><div className="text-xs text-muted-foreground">{l}</div></div>
          ))}
        </div>
      </section>

      {edit && (
        <section className="glass grid gap-4 p-6 animate-fade-up md:grid-cols-2">
          <Field label="Name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inp} /></Field>
          <Field label="Study level"><select value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })} className={inp}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></Field>
          <Field label="My goal"><input value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })} placeholder="e.g. Build my first website" className={inp} /></Field>
          <Field label="Daily target (minutes)"><input type="number" min={5} value={f.target} onChange={(e) => setF({ ...f, target: Number(e.target.value) })} className={inp} /></Field>
          <Field label="My picture"><select value={heroKind(f)} onChange={(e) => setF({ ...f, gender: e.target.value === "boy" ? "boy" : "girl" })} className={inp}><option value="girl">Girl</option><option value="boy">Boy</option></select></Field>
          <div className="md:col-span-2"><div className="mb-2 text-xs font-semibold text-muted-foreground">Interests</div>
            <div className="flex flex-wrap gap-2">{[...INTERESTS, "Communication & Personal"].map((c) => { const on = f.interests.includes(c); return <button key={c} type="button" aria-pressed={on} onClick={() => setF({ ...f, interests: on ? f.interests.filter((x) => x !== c) : [...f.interests, c] })} className={cn("rounded-full border px-3 py-1 text-xs font-semibold", on ? "border-primary bg-primary/25" : "border-border")}>{c}</button>; })}</div>
          </div>
          <div className="flex gap-3 md:col-span-2"><button className={btnPrimary} onClick={save}>Save profile</button><button className={btnGhost} onClick={() => setEdit(false)}>Cancel</button></div>
        </section>
      )}

      {account && (
        <section className="glass p-5">
          <h2 className="font-bold">Account</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0 text-sm">
              <div className="truncate"><span className="text-muted-foreground">Email:</span> <b>{account.email}</b></div>
              <div className="text-muted-foreground">Member since {account.created}</div>
              <p className="mt-2 text-xs text-muted-foreground">Demo sign-in: this account exists only in this browser on this device and is not secure sign-in.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnGhost} onClick={() => logout()}><LogOut className="size-4" /> Log out</button>
              <AlertDialog>
                <AlertDialogTrigger className={cn(btnGhost, "text-destructive")}><Trash2 className="size-4" /> Delete account</AlertDialogTrigger>
                <AlertDialogContent className="glass">
                  <AlertDialogHeader><AlertDialogTitle>Delete this account?</AlertDialogTitle><AlertDialogDescription>This removes the account and all of its progress from this device. It cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                  <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { deleteAccount(); toast("Account deleted"); }}>Delete account</AlertDialogAction></AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass p-5">
          <div className="mb-3 flex justify-between"><h2 className="font-bold">Your Learning Stats</h2><Link to="/growth" className="text-xs font-semibold text-primary-glow">View report →</Link></div>
          <svg viewBox="0 0 100 42" className="h-36 w-full" preserveAspectRatio="none" aria-label="XP over the last 14 days">
            <polyline points={pts} fill="none" stroke="var(--primary-glow)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </svg>
          <p className="text-xs text-muted-foreground">XP earned over the last 14 days</p>
        </section>
        <section className="glass p-5">
          <h2 className="mb-3 font-bold">Selected skills</h2>
          {active.length ? <div className="flex flex-wrap gap-2">{active.map((k) => <Link key={k.id} to="/skills/$id" params={{ id: k.id }} className="flex items-center gap-2 rounded-full bg-secondary/60 py-1 pl-1 pr-3 text-xs font-semibold"><SkillIcon id={k.id} size="sm" className="size-7" />{k.n} · {sp(S, k)}%</Link>)}</div> : <p className="text-sm text-muted-foreground">Start or save a skill to see it here.</p>}
          <h2 className="mb-2 mt-5 font-bold">Badges</h2>
          <div className="flex flex-wrap gap-2">{AC.map((a) => { const I = BADGE_ICONS[a.i] ?? Trophy; const u = S.ach?.[a.n]; return <span key={a.n} title={a.n} className={cn("grid size-10 place-items-center rounded-xl", u ? "bg-linear-to-br from-gold to-primary-glow text-background" : "bg-muted text-muted-foreground opacity-50")}><I className="size-5" /></span>; })}</div>
        </section>
      </div>
      <section className="glass p-5">
        <h2 className="mb-3 font-bold">Recent activity</h2>
        {recent.length ? <ul className="grid gap-2 sm:grid-cols-2">{recent.map(([k, d]) => { const [id, mi, li] = k.split(":"); const x = sk(id ?? ""); return <li key={k} className="rounded-xl bg-secondary/40 p-3 text-sm"><b>{x?.p[Number(mi)]?.l[Number(li)]}</b><div className="text-xs text-muted-foreground">{x?.n} · {d}</div></li>; })}</ul> : <Tag>No activity yet</Tag>}
      </section>
    </div>
  );
}
const inp = "w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm outline-hidden focus:border-primary";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">{label}</span>{children}</label>;
}
