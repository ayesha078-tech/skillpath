import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { KEY, defS, touch, type State } from "./skillpath";

let S: State = defS();
let loaded = false;
const SERVER = defS();
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;

  try {
    const r = JSON.parse(localStorage.getItem(KEY) || "null");

    if (r && typeof r === "object") {
      S = Object.assign(defS(), r);
    }
  } catch {
    S = defS();
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    // Ignore storage errors
  }
}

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
  subs.forEach((f) => f());
}

/** Replace the current learner's complete state. */
export function replaceState(n: State) {
  load();
  S = Object.assign(defS(), n);
  persist();
  subs.forEach((f) => f());
}

/** Reset the current learner's state. */
export function resetState() {
  load();
  S = defS();
  persist();
  subs.forEach((f) => f());
}

/** Return to the welcome screen without deleting saved learning progress. */
export function switchLearner() {
  load();
  S = { ...S, p: null };
  persist();
  subs.forEach((f) => f());
}