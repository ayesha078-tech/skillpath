import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";

import {
  LayoutDashboard,
  Search,
  Map,
  Sparkles,
  Target,
  FolderKanban,
  FlaskConical,
  Combine,
  Trophy,
  Briefcase,
  TrendingUp,
  User,
  Settings,
  Bell,
  Menu,
  Rocket,
  LogOut,
  NotebookPen,
  Flame,
  Star,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import { useSP, useUid, update } from "@/lib/store";
import { logout, useAccount } from "@/lib/auth";
import { MS, level, needsWelcome, newProfile, stat } from "@/lib/skillpath";
import { Welcome } from "@/components/app/Welcome";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/explore", label: "Explore Skills", icon: Search },
  { to: "/roadmaps", label: "Roadmaps", icon: Map },
  { to: "/review", label: "Notes & Flashcards", icon: NotebookPen },
  { to: "/discover", label: "Discover Me", icon: Sparkles },
  { to: "/missions", label: "Daily Missions", icon: Target },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/lab", label: "Project Lab", icon: FlaskConical },
  { to: "/combos", label: "Skill Builder", icon: Combine },
  { to: "/achievements", label: "Achievements", icon: Trophy },
  { to: "/portfolio", label: "Portfolio", icon: Briefcase },
  { to: "/growth", label: "Growth Report", icon: TrendingUp },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <svg viewBox="0 0 48 48" className="size-9" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b79bff" />
            <stop offset="1" stopColor="#5b8cff" />
          </linearGradient>
        </defs>

        <g transform="rotate(45 24 24)">
          <path
            d="M24 3c6 6 9 14 9 23H15c0-9 3-17 9-23z"
            fill="url(#lg)"
          />
          <circle cx="24" cy="17" r="3.6" fill="#0d0a30" />
          <path
            d="M15 25l-6 11 8-3zM33 25l6 11-8-3z"
            fill="#6d3df0"
          />
          <path d="M20 29h8l-4 13z" fill="#ffb454" />
        </g>
      </svg>

      <span className="text-xl font-extrabold tracking-tight">
        SkillPath
      </span>
    </Link>
  );
}

function NavList({ onNav }: { onNav?: () => void }) {
  const path = useRouterState({
    select: (s) => s.location.pathname,
  });

  return (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => {
        const active =
          to === "/"
            ? path === "/"
            : path.startsWith(to) ||
              (to === "/explore" && path.startsWith("/skills"));

        return (
          <Link
            key={to}
            to={to}
            onClick={onNav}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
              active
                ? "bg-gradient-primary text-primary-foreground glow"
                : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            <Icon className="size-4.5 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SideCard({ onNav }: { onNav?: () => void }) {
  return (
    <Link
      to="/discover"
      onClick={onNav}
      className="mt-6 block rounded-2xl bg-gradient-hero p-4 text-center ring-1 ring-primary/40 lift"
    >
      <Rocket className="mx-auto size-7 text-gold" />

      <div className="mt-2 text-sm font-bold text-primary-foreground">
        Discover your potential
      </div>

      <div className="text-[11px] text-primary-foreground/70">
        Find skills that fit you
      </div>
    </Link>
  );
}

/** Sidebar contents: the logo stays fixed at the top, the navigation scrolls, the account stays at the bottom. */
function SidebarBody({ onNav }: { onNav?: () => void }) {
  const S = useSP();
  const account = useAccount();
  const name = S.p?.name || account?.name || "Learner";
  const s = stat(S);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-sidebar-border px-5 py-4" data-testid="sidebar-logo">
        <Logo />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4" data-testid="sidebar-scroll">
        <NavList {...(onNav ? { onNav } : {})} />
        <SideCard {...(onNav ? { onNav } : {})} />
      </div>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground">
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{name}</div>
            <div className="truncate text-[11px] text-muted-foreground">Level {level(s.xp)} · {s.xp} XP</div>
          </div>
          <button
            type="button"
            onClick={() => { onNav?.(); logout(); }}
            aria-label="Log out"
            title="Log out"
            className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Notifications() {
  const S = useSP();

  const m = MS[new Date().getDate() % MS.length];
  const s = stat(S);

  const achievements = Object.entries(S.ach ?? {})
    .sort((a, b) => String(b[1]).localeCompare(String(a[1])))
    .slice(0, 3);

  const items = [
    m && !S.mis?.[m.id]
      ? `Today's mission: ${m.n} (+20 XP)`
      : "Today's mission is complete. Nice work!",

    s.st > 0
      ? `You're on a ${s.st}-day streak. Keep it going!`
      : "Complete a lesson today to start a streak.",

    ...achievements.map(
      ([n, d]) => `Badge unlocked: ${n} · ${d}`
    ),
  ];

  const fresh =
    !!m &&
    !S.mis?.[m.id] &&
    S.notif?.["dot"] !== false;

  return (
    <Popover>
      <PopoverTrigger
        aria-label="Notifications"
        className="relative grid size-10 place-items-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground"
      >
        <Bell className="size-5" />

        {fresh && (
          <span className="absolute right-2 top-2 size-2 rounded-full bg-primary-glow ring-2 ring-background" />
        )}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 glass p-3">
        <div className="mb-2 text-sm font-bold">Notifications</div>

        <ul className="space-y-2">
          {items.map((t, i) => (
            <li
              key={i}
              className="rounded-lg bg-secondary/60 px-3 py-2 text-xs"
            >
              {t}
            </li>
          ))}
        </ul>

        <Link
          to="/missions"
          className="mt-3 block text-center text-xs font-semibold text-primary-glow"
        >
          Open daily missions
        </Link>
      </PopoverContent>
    </Popover>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const S = useSP();
  const uid = useUid();
  const account = useAccount();
  const path = useRouterState({ select: (s) => s.location.pathname });

  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [ready, setReady] = useState(false);

  const navigate = useNavigate();

  const name = S.p?.name || account?.name || "Learner";
  const s = stat(S);

  useEffect(() => {
    setReady(true);
  }, []);

  // The mobile menu closes whenever the page changes.
  useEffect(() => {
    setOpen(false);
  }, [path]);

  // A signed-in account always has a profile, even after an import that had none.
  const missingProfile = !!uid && needsWelcome(S);
  useEffect(() => {
    if (missingProfile) update((st) => { st.p = newProfile(account?.name || "Learner"); }, false);
  }, [missingProfile, account?.name]);

  // THEME MANAGEMENT
  useEffect(() => {
    const root = document.documentElement;

    const apply = () => {
      const light =
        S.th === "light" ||
        (S.th === "auto" &&
          window.matchMedia("(prefers-color-scheme: light)").matches);

      root.classList.toggle("light", light);
    };

    apply();

    if (S.th !== "auto") return;

    const media = window.matchMedia("(prefers-color-scheme: light)");
    media.addEventListener("change", apply);

    return () => media.removeEventListener("change", apply);
  }, [S.th]);

  // LOADING SCREEN
  if (!ready) {
    return (
      <div
        className="grid min-h-screen place-items-center bg-background"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-col items-center gap-4">
          <Logo />
          <div className="size-8 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          <span className="text-sm text-muted-foreground">
            Loading SkillPath...
          </span>
        </div>
      </div>
    );
  }

  // WELCOME, LOGIN AND REGISTRATION
  if (!uid) {
    return <Welcome />;
  }

  return (
    <div className="min-h-screen">
      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border bg-sidebar backdrop-blur-xl lg:block">
        <SidebarBody />
      </aside>

      {/* MOBILE SIDEBAR */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="w-[min(18rem,85vw)] gap-0 border-sidebar-border bg-sidebar p-0 backdrop-blur-xl"
        >
          <SheetTitle className="sr-only">SkillPath menu</SheetTitle>
          <SidebarBody onNav={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        {/* HEADER */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border/60 bg-background/60 px-4 py-3 backdrop-blur-xl sm:px-6">
          <button
            className="grid size-10 place-items-center rounded-xl hover:bg-secondary lg:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </button>

          {/* SEARCH */}
          <form
            className="relative min-w-0 flex-1 sm:max-w-md"
            onSubmit={(e) => {
              e.preventDefault();
              navigate({
                to: "/explore",
                search: { q: q || undefined },
              });
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search skills, topics..."
              aria-label="Search skills"
              className="w-full rounded-xl border border-border bg-secondary/50 py-2.5 pl-9 pr-3 text-sm outline-hidden placeholder:text-muted-foreground focus:border-primary"
            />
          </form>

          {/* HEADER ACTIONS */}
          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/achievements"
              className="hidden items-center gap-3 rounded-xl border border-border bg-secondary/50 px-3 py-2 text-xs font-bold sm:flex"
              aria-label={`${s.st} day streak, ${s.xp} XP`}
            >
              <span className="inline-flex items-center gap-1"><Flame className="size-4 text-gold" />{s.st}</span>
              <span className="inline-flex items-center gap-1"><Star className="size-4 fill-gold text-gold" />{s.xp}</span>
            </Link>
            <Notifications />

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Profile menu"
                className="grid size-10 place-items-center rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground glow"
              >
                {name.charAt(0).toUpperCase()}
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="glass w-52">
                <div className="px-2 py-1.5">
                  <div className="truncate text-sm font-semibold">{name}</div>
                  {account && <div className="truncate text-[11px] text-muted-foreground">{account.email}</div>}
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                  <Link to="/profile">
                    <User className="mr-2 size-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/growth">
                    <TrendingUp className="mr-2 size-4" />
                    Growth report
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/settings">
                    <Settings className="mr-2 size-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onSelect={() => logout()}
                  className="cursor-pointer"
                >
                  <LogOut className="mr-2 size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}