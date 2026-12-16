import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Eye, EyeOff, FlaskConical, ShieldAlert, Trophy } from "lucide-react";
import { HERO } from "@/lib/hero";
import { INTERESTS, type Gender } from "@/lib/skillpath";
import { confirmError, emailError, hasLegacyProgress, login, nameError, passwordError, register } from "@/lib/auth";
import { Logo } from "@/components/app/AppShell";
import { btnGhost, btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

type Mode = "welcome" | "login" | "register";
type Errors = Partial<Record<"name" | "email" | "password" | "confirm", string>>;
const inp = "w-full rounded-xl border bg-secondary/40 px-3 py-2.5 text-sm outline-hidden focus:border-primary";

function Field({ id, label, error, children }: { id: string; label: string; error?: string | undefined; children: ReactNode }) {
  return (
    <div className="mt-4">
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-muted-foreground">{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

function PasswordInput({ id, value, onChange, error, autoComplete }: { id: string; value: string; onChange: (v: string) => void; error?: string | undefined; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inp, "pr-11", error ? "border-destructive" : "border-border")}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

const DemoNote = () => (
  <p className="mt-5 flex gap-2 rounded-xl bg-gold/10 p-3 text-[11px] leading-relaxed text-gold">
    <ShieldAlert className="size-4 shrink-0" />
    <span>Demo sign-in: your account and progress are saved only in this browser on this device. It is not secure sign-in, so do not use a password you use anywhere else.</span>
  </p>
);

/** Shown whenever nobody is signed in: a welcome page that leads to login or registration. */
export function Welcome() {
  const [mode, setMode] = useState<Mode>("welcome");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [gender, setGender] = useState<Gender | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const go = (m: Mode) => { setMode(m); setErrors({}); setPassword(""); setConfirm(""); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (mode === "register") {
      const found: Errors = {};
      const add = (k: keyof Errors, v: string) => { if (v) found[k] = v; };
      add("name", nameError(name)); add("email", emailError(email)); add("password", passwordError(password)); add("confirm", confirmError(password, confirm));
      setErrors(found);
      if (Object.keys(found).length) return;
    }
    setBusy(true);
    const r = mode === "register"
      ? await register({ name, email, password, confirm, interests, ...(gender ? { gender } : {}) })
      : await login(email, password);
    setBusy(false);
    if (!r.ok) setErrors({ [r.field]: r.error });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="mx-auto grid min-h-full max-w-5xl items-center gap-8 px-5 py-10 md:grid-cols-2">
        {mode === "welcome" ? (
          <div className="glass glow p-6 sm:p-8 animate-fade-up">
            <Logo />
            <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome to SkillPath</h1>
            <p className="mt-2 text-sm text-muted-foreground">Discover skills, follow step-by-step roadmaps, build real projects and watch your progress grow.</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cyan/15 text-cyan"><BookOpen className="size-4" /></span>18 skills with lessons and videos in Urdu and English</li>
              <li className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-success/15 text-success"><FlaskConical className="size-4" /></span>A project lab with a task board for every project</li>
              <li className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold"><Trophy className="size-4" /></span>XP, levels, badges, streaks and weekly challenges</li>
            </ul>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button type="button" className={cn(btnPrimary, "justify-center")} onClick={() => go("register")}>Create account <ArrowRight className="size-4" /></button>
              <button type="button" className={cn(btnGhost, "justify-center")} onClick={() => go("login")}>Log in</button>
            </div>
            <DemoNote />
          </div>
        ) : (
          <form className="glass glow p-6 sm:p-8 animate-fade-up" onSubmit={submit} noValidate>
            <button type="button" onClick={() => go("welcome")} className="mb-4 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" /> Back</button>
            <Logo />
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">{mode === "login" ? "Log in to SkillPath" : "Create your account"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{mode === "login" ? "Welcome back. Pick up where you left off." : "It takes a minute. Your progress stays with your account on this device."}</p>

            {mode === "register" && (
              <Field id="reg-name" label="Your name" error={errors.name}>
                <input id="reg-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="given-name" placeholder="e.g. Ayesha"
                  aria-invalid={!!errors.name} className={cn(inp, errors.name ? "border-destructive" : "border-border")} />
              </Field>
            )}
            <Field id="auth-email" label="Email" error={errors.email}>
              <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="name@example.com"
                aria-invalid={!!errors.email} className={cn(inp, errors.email ? "border-destructive" : "border-border")} />
            </Field>
            <Field id="auth-password" label="Password" error={errors.password}>
              <PasswordInput id="auth-password" value={password} onChange={setPassword} error={errors.password} autoComplete={mode === "login" ? "current-password" : "new-password"} />
              {mode === "register" && !errors.password && <p className="mt-1.5 text-[11px] text-muted-foreground">At least 8 characters, with a letter and a number.</p>}
            </Field>
            {mode === "register" && (
              <>
                <Field id="auth-confirm" label="Confirm password" error={errors.confirm}>
                  <PasswordInput id="auth-confirm" value={confirm} onChange={setConfirm} error={errors.confirm} autoComplete="new-password" />
                </Field>
                <div className="mt-4" role="group" aria-label="I am a">
                  <div className="mb-2 text-xs font-semibold text-muted-foreground">I am a (optional)</div>
                  <div className="grid grid-cols-2 gap-3">
                    {(["girl", "boy"] as const).map((g) => (
                      <button key={g} type="button" aria-pressed={gender === g} onClick={() => setGender(gender === g ? null : g)}
                        className={cn("rounded-xl border px-3 py-2.5 text-sm font-semibold", gender === g ? "border-primary bg-primary/25" : "border-border")}>
                        {g === "girl" ? "Girl" : "Boy"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-4">
                  <div className="mb-2 text-xs font-semibold text-muted-foreground">What interests you? (optional)</div>
                  <div className="flex flex-wrap gap-2">
                    {INTERESTS.map((c) => {
                      const on = interests.includes(c);
                      return (
                        <button key={c} type="button" aria-pressed={on} onClick={() => setInterests(on ? interests.filter((x) => x !== c) : [...interests, c])}
                          className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold", on ? "border-primary bg-primary/25" : "border-border")}>
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {hasLegacyProgress() && <p className="mt-4 rounded-xl bg-success/10 p-3 text-xs text-success">Progress already saved on this device will be kept and attached to this account.</p>}
              </>
            )}

            <button type="submit" disabled={busy} className={cn(btnPrimary, "mt-6 w-full justify-center")}>
              {mode === "login" ? "Log in" : "Create account"} <ArrowRight className="size-4" />
            </button>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              {mode === "login" ? "New to SkillPath? " : "Already have an account? "}
              <button type="button" className="font-semibold text-primary-glow" onClick={() => go(mode === "login" ? "register" : "login")}>
                {mode === "login" ? "Create an account" : "Log in"}
              </button>
            </p>
            <DemoNote />
          </form>
        )}
        <img src={HERO[gender ?? "girl"]} alt="" width={900} height={675} className="pointer-events-none hidden w-full mix-blend-screen md:block animate-float" />
      </div>
    </div>
  );
}
