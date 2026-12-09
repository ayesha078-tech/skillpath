import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { HERO } from "@/lib/hero";
import { replaceState, useSP } from "@/lib/store";
import { INTERESTS, freshStart, type Gender } from "@/lib/skillpath";
import { Logo } from "@/components/app/AppShell";
import { btnPrimary } from "@/components/app/ui";
import { cn } from "@/lib/utils";

/** First-visit screen: asks who is learning on this device before any dashboard is shown. */
export function Welcome() {
  const S = useSP();
  const [name, setName] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [gender, setGender] = useState<Gender | null>(null);
  const ok = name.trim().length > 0 && gender !== null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background">
      <div className="mx-auto grid min-h-full max-w-5xl items-center gap-8 px-5 py-10 md:grid-cols-2">
        <form
          className="glass glow p-6 sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (!ok || !gender) return;
            replaceState(freshStart(S, name, interests, gender));
          }}
        >
          <Logo />
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Welcome to SkillPath</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tell us your name to start. Your progress is saved only on this device, so everyone gets their own fresh start.
          </p>
          <label className="mt-6 block">
            <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Your name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              autoComplete="given-name"
              placeholder="e.g. Ayesha"
              className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm outline-hidden focus:border-primary"
            />
          </label>
          <div className="mt-5" role="group" aria-label="I am a">
            <div className="mb-2 text-xs font-semibold text-muted-foreground">I am a</div>
            <div className="grid grid-cols-2 gap-3">
              {(["girl", "boy"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={gender === g}
                  onClick={() => setGender(g)}
                  className={cn("rounded-xl border px-3 py-2.5 text-sm font-semibold", gender === g ? "border-primary bg-primary/25" : "border-border")}
                >
                  {g === "girl" ? "Girl" : "Boy"}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5">
            <div className="mb-2 text-xs font-semibold text-muted-foreground">What interests you? (optional)</div>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((c) => {
                const on = interests.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setInterests(on ? interests.filter((x) => x !== c) : [...interests, c])}
                    className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold", on ? "border-primary bg-primary/25" : "border-border")}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
          <button type="submit" disabled={!ok} className={cn(btnPrimary, "mt-7 w-full justify-center disabled:opacity-50")}>
            Start learning <ArrowRight className="size-4" />
          </button>
        </form>
        <img src={HERO[gender ?? "girl"]} alt="" width={900} height={675} className="pointer-events-none hidden w-full mix-blend-screen md:block animate-float" />
      </div>
    </div>
  );
}
