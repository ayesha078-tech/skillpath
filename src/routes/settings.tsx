import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bell, Database, Download, Lock, Monitor, Moon, Palette, Sun, Upload, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useSP, update, replaceState, resetState } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { PageHeader, btnGhost, btnPrimary } from "@/components/app/ui";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings", "Customise SkillPath's appearance, notifications, privacy and data."),
  component: Settings,
});
const TABS = [["appearance", "Appearance", Palette], ["notifications", "Notifications", Bell], ["privacy", "Privacy", Lock], ["data", "Data & Export", Database]] as const;

function Settings() {
  const S = useSP();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("appearance");
  const file = useRef<HTMLInputElement>(null);
  const exportData = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }));
    a.download = "skillpath-data.json"; a.click(); toast.success("Data exported");
  };
  const importData = (f?: File) => {
    if (!f) return;
    f.text().then((t) => { try { const o = JSON.parse(t); if (!o || typeof o !== "object") throw 0; replaceState(o); toast.success("Data imported"); } catch { toast.error("That file is not valid SkillPath data"); } });
  };
  return (
    <div className="animate-fade-up">
      <PageHeader title="Settings" sub="Customise your experience" />
      <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="glass flex gap-1 overflow-x-auto p-2 md:flex-col">
          {TABS.map(([k, l, I]) => (
            <button key={k} onClick={() => setTab(k)} className={cn("flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium", tab === k ? "bg-gradient-primary text-primary-foreground" : "hover:bg-secondary")}><I className="size-4" />{l}</button>
          ))}
        </nav>
        <section className="glass min-w-0 p-6">
          {tab === "appearance" && (
            <>
              <h2 className="text-lg font-bold">Appearance</h2>
              <p className="mb-4 text-sm text-muted-foreground">Choose your preferred theme</p>
              <div className="grid grid-cols-3 gap-3">
                {([["dark", "Dark", Moon, "Recommended"], ["light", "Light", Sun, ""], ["auto", "Auto", Monitor, "Follow system"]] as const).map(([k, l, I, d]) => (
                  <button key={k} onClick={() => update((s) => { s.th = k; }, false)} aria-pressed={S.th === k}
                    className={cn("rounded-2xl border p-4 text-center transition-all", S.th === k ? "border-primary bg-primary/15 glow" : "border-border hover:border-primary/50")}>
                    <I className="mx-auto size-8 text-primary-glow" /><div className="mt-2 text-sm font-bold">{l}</div><div className="text-[11px] text-muted-foreground">{d}</div>
                  </button>
                ))}
              </div>
            </>
          )}
          {tab === "notifications" && (
            <>
              <h2 className="mb-4 text-lg font-bold">Notifications</h2>
              <div className="flex items-center justify-between gap-4 rounded-xl bg-secondary/40 p-4">
                <div><div className="font-semibold">Mission reminder dot</div><div className="text-xs text-muted-foreground">Show a dot on the bell when today's mission isn't done.</div></div>
                <Switch checked={S.notif?.["dot"] !== false} onCheckedChange={(v) => update((s) => { s.notif = { ...(s.notif ?? {}), dot: v }; }, false)} aria-label="Mission reminder dot" />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Notifications appear inside SkillPath only. No emails are sent.</p>
            </>
          )}
          {tab === "privacy" && (
            <>
              <h2 className="mb-2 text-lg font-bold">Privacy</h2>
              <p className="text-sm text-muted-foreground">SkillPath stores your account, profile, lessons, notes, flashcards, missions, projects and badges only in this browser on this device. Nothing is sent to a server. Sign-in here is a demonstration, not secure sign-in: anyone who can use this device can open the saved data, so do not use a password you use elsewhere. Clearing your browser data or using another device starts fresh, so export a backup if you want to keep your progress.</p>
            </>
          )}
          {tab === "data" && (
            <>
              <h2 className="mb-4 text-lg font-bold">Data & Export</h2>
              <div className="flex flex-wrap gap-3">
                <button className={btnPrimary} onClick={exportData}><Download className="size-4" /> Export my data</button>
                <button className={btnGhost} onClick={() => file.current?.click()}><Upload className="size-4" /> Import data</button>
                <input ref={file} type="file" accept="application/json" className="hidden" onChange={(e) => importData(e.target.files?.[0])} />
                <AlertDialog>
                  <AlertDialogTrigger className={cn(btnGhost, "text-destructive")}><Trash2 className="size-4" /> Reset all progress</AlertDialogTrigger>
                  <AlertDialogContent className="glass">
                    <AlertDialogHeader><AlertDialogTitle>Reset all progress?</AlertDialogTitle><AlertDialogDescription>This erases the lessons, notes, flashcards, missions, projects and badges of this account on this device. Your account and name stay. Export first if you want a backup.</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { resetState(); toast("Progress reset"); }}>Reset everything</AlertDialogAction></AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
