import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { KEY, defS, newProfile, touch, type State } from "./skillpath";

/** Which account is signed in on this device. Kept in localStorage so the session survives a reload. */
export const SESSION_KEY = "skillpath_session_v1";
/** Each account's learning data lives under its own key, so accounts never see each other's progress. */
export const dataKey = (uid: string) => `${KEY}:${uid}`;

let S: State = defS();
let uid: string | null = null;
let loaded = false;
const SERVER = defS();
const subs = new Set<() => void>();

function read(key: string): State | null {
  try {
    const r = JSON.parse(localStorage.getItem(key) || "null");
    return r && typeof r === "object" ? Object.assign(defS(), r) : null;
  } catch {
    return null;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;

  try {
    uid = localStorage.getItem(SESSION_KEY) || null;
  } catch {
    uid = null;
  }
  S = (uid && read(dataKey(uid))) || defS();
}

function persist() {
  if (!uid) return;
  try {
    localStorage.setItem(dataKey(uid), JSON.stringify(S));
  } catch {
    // Ignore storage errors
  }
}

const notify = () => subs.forEach((f) => f());

const subscribe = (f: () => void) => {
  load();
  subs.add(f);
  f();
  return () => subs.delete(f);
};

const get = () => {
  load();
  return S;
};

export function useSP(): State {
  return useSyncExternalStore(subscribe, get, () => SERVER);
}

/** The signed-in account's id, or null when nobody is signed in. */
export function useUid(): string | null {
  return useSyncExternalStore(subscribe, () => { load(); return uid; }, () => null);
}
export const currentUid = () => { load(); return uid; };

/** Sign an account in (or out with null) and load its saved learning data. `initial` seeds a brand-new account. */
export function setUser(next: string | null, initial?: State) {
  load();
  uid = next;
  try {
    if (next) localStorage.setItem(SESSION_KEY, next);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
  const saved = next ? read(dataKey(next)) : null;
  S = saved ?? (next && initial ? Object.assign(defS(), initial) : defS());
  if (next && !saved) persist();
  notify();
}

/** Update a copy of the current learner's state. */
export function update(fn: (s: State) => void, track = true) {
  load();

  const next: State = structuredClone(S);
  fn(next);

  if (track) {
    for (const a of touch(next)) {
      toast.success(`Achievement unlocked: ${a}`);
    }
  }

  S = next;
  persist();
  notify();
}

/** Replace the current learner's complete state. */
export function replaceState(n: State) {
  load();
  S = Object.assign(defS(), n);
  persist();
  notify();
}

/** Erase the current learner's progress. The account, name and theme stay. */
export function resetState() {
  load();
  S = { ...defS(), th: S.th, p: S.p ? newProfile(S.p.name, [], S.p.gender) : null };
  persist();
  notify();
}
