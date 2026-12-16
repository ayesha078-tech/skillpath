import { useMemo } from "react";
import { KEY, defS, freshStart, type Gender, type State } from "./skillpath";
import { currentUid, dataKey, setUser, useUid } from "./store";

/*
 * Demonstration sign-in only. Accounts live in this browser's localStorage, so anyone with access to
 * the device can read or change them. This is not production-secure authentication.
 */
export type Account = { id: string; name: string; email: string; salt: string; hash: string; created: string };
export const ACCOUNTS_KEY = "skillpath_accounts_v1";

export const normEmail = (e: string) => e.trim().toLowerCase();
export const nameError = (v: string) => (v.trim().length < 2 ? "Enter your name (at least 2 letters)." : v.trim().length > 40 ? "Keep your name under 40 letters." : "");
export const emailError = (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address, like name@example.com.");
export const passwordError = (v: string) =>
  v.length < 8 ? "Use at least 8 characters." : !/[A-Za-z]/.test(v) || !/\d/.test(v) ? "Use at least one letter and one number." : "";
export const confirmError = (p: string, c: string) => (p === c ? "" : "The two passwords do not match.");

export function readAccounts(): Account[] {
  try {
    const r = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]");
    return Array.isArray(r) ? r : [];
  } catch {
    return [];
  }
}
const writeAccounts = (a: Account[]) => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(a));

const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function digest(password: string, salt: string) {
  const text = `${salt}:${password}`;
  if (globalThis.crypto?.subtle) return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  // Browsers only offer SHA-256 on https or localhost; elsewhere fall back to a simple checksum.
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return `x${h.toString(16)}`;
}
const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

/** Progress saved on this device before accounts existed. The first account created keeps it. */
function legacyState(): State | null {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || "null");
    return r && typeof r === "object" && r.p?.name ? Object.assign(defS(), r) : null;
  } catch {
    return null;
  }
}
export const hasLegacyProgress = () => typeof window !== "undefined" && !!legacyState();

export type AuthResult = { ok: true } | { ok: false; field: "name" | "email" | "password" | "confirm"; error: string };
export type RegisterInput = { name: string; email: string; password: string; confirm: string; gender?: Gender; interests?: string[] };

export async function register(input: RegisterInput): Promise<AuthResult> {
  const checks: ["name" | "email" | "password" | "confirm", string][] = [
    ["name", nameError(input.name)],
    ["email", emailError(input.email)],
    ["password", passwordError(input.password)],
    ["confirm", confirmError(input.password, input.confirm)],
  ];
  for (const [field, error] of checks) if (error) return { ok: false, field, error };

  const accounts = readAccounts();
  const email = normEmail(input.email);
  if (accounts.some((a) => a.email === email)) return { ok: false, field: "email", error: "An account with this email already exists. Log in instead." };

  const salt = newId();
  const account: Account = { id: newId(), name: input.name.trim(), email, salt, hash: await digest(input.password, salt), created: new Date().toISOString().slice(0, 10) };
  writeAccounts([...accounts, account]);

  const old = legacyState();
  const fresh = freshStart(defS(), account.name, input.interests ?? [], input.gender);
  const initial: State = old ? { ...old, p: { ...fresh.p!, ...old.p!, name: account.name } } : fresh;
  if (old) localStorage.removeItem(KEY);
  setUser(account.id, initial);
  return { ok: true };
}

export async function login(emailIn: string, password: string): Promise<AuthResult> {
  if (emailError(emailIn)) return { ok: false, field: "email", error: emailError(emailIn) };
  if (!password) return { ok: false, field: "password", error: "Enter your password." };
  const account = readAccounts().find((a) => a.email === normEmail(emailIn));
  if (!account) return { ok: false, field: "email", error: "No account with this email on this device. Create one first." };
  if ((await digest(password, account.salt)) !== account.hash) return { ok: false, field: "password", error: "That password is not correct." };
  setUser(account.id);
  return { ok: true };
}

export const logout = () => setUser(null);

/** Remove the signed-in account and its learning data from this device. */
export function deleteAccount() {
  const id = currentUid();
  if (!id) return;
  writeAccounts(readAccounts().filter((a) => a.id !== id));
  localStorage.removeItem(dataKey(id));
  setUser(null);
}

export function useAccount(): Account | null {
  const id = useUid();
  return useMemo(() => (id ? (readAccounts().find((a) => a.id === id) ?? null) : null), [id]);
}
