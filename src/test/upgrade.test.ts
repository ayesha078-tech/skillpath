import { beforeEach, describe, expect, it } from "vitest";
import { SK, WEEKLY, WEEK_XP, boardTasks, challengeKey, defS, moduleLevel, stat, taskProgress, weekDays } from "@/lib/skillpath";
import { confirmError, emailError, login, logout, nameError, passwordError, register } from "@/lib/auth";
import { SESSION_KEY, currentUid, dataKey, update } from "@/lib/store";

describe("registration form rules", () => {
  it("needs a name, a valid email, a strong enough password and a matching confirmation", () => {
    expect(nameError("A")).not.toBe("");
    expect(nameError("Ayesha")).toBe("");
    expect(emailError("ayesha@")).not.toBe("");
    expect(emailError("ayesha@example.com")).toBe("");
    expect(passwordError("short1")).not.toBe("");
    expect(passwordError("onlyletters")).not.toBe("");
    expect(passwordError("learn1234")).toBe("");
    expect(confirmError("learn1234", "learn12345")).not.toBe("");
    expect(confirmError("learn1234", "learn1234")).toBe("");
  });
});

describe("accounts on this device", () => {
  beforeEach(() => { logout(); localStorage.clear(); });
  const input = { name: "Ayesha", email: "Ayesha@Example.com", password: "learn1234", confirm: "learn1234" };

  it("registers, keeps the session, logs out and logs back in with the right password only", async () => {
    expect(await register(input)).toEqual({ ok: true });
    const id = currentUid();
    expect(id).toBeTruthy();
    expect(localStorage.getItem(SESSION_KEY)).toBe(id);
    expect(JSON.stringify(localStorage)).not.toContain("learn1234");

    logout();
    expect(currentUid()).toBeNull();
    expect(await login("ayesha@example.com", "wrong1234")).toMatchObject({ ok: false, field: "password" });
    expect(await login("ayesha@example.com", "learn1234")).toEqual({ ok: true });
    expect(currentUid()).toBe(id);
  });

  it("refuses a second account with the same email and keeps each account's progress separate", async () => {
    await register(input);
    update((S) => { S.les["web:0:0"] = "2026-12-16"; });
    const first = currentUid()!;
    logout();
    expect(await register(input)).toMatchObject({ ok: false, field: "email" });
    expect(await register({ ...input, name: "Umer", email: "umer@example.com" })).toEqual({ ok: true });
    expect(JSON.parse(localStorage.getItem(dataKey(currentUid()!))!).les).toEqual({});
    expect(JSON.parse(localStorage.getItem(dataKey(first))!).les).toEqual({ "web:0:0": "2026-12-16" });
  });
});

describe("levels, weekly challenges and project tasks", () => {
  it("runs every roadmap from Beginner through Intermediate to Advanced", () => {
    for (const s of SK) {
      const levels = s.p.map((_, i) => moduleLevel(s, i));
      expect(levels[0]).toBe("Beginner");
      expect(levels.at(-1)).toBe("Advanced");
      expect(levels).toContain("Intermediate");
    }
  });

  it("counts a week from Monday to Sunday", () => {
    const days = weekDays(new Date("2026-12-16T09:00:00Z"));
    expect(days[0]).toBe("2026-12-14");
    expect(days[6]).toBe("2026-12-20");
  });

  it("reaches the lesson challenge at 5 lessons in the week and gives 30 XP when claimed", () => {
    const S = defS();
    const days = weekDays(new Date("2026-12-16T09:00:00Z"));
    const c = WEEKLY.find((x) => x.id === "les")!;
    for (let i = 0; i < 4; i++) S.les[`web:0:${i}`] = "2026-12-15";
    S.les["web:0:7"] = "2026-12-07";
    expect(c.value(S, days)).toBe(4);
    S.les["web:0:4"] = "2026-12-16";
    expect(c.value(S, days)).toBe(c.goal);
    const before = stat(S).xp;
    S.wk = { [challengeKey(days, c.id)]: "2026-12-16" };
    expect(stat(S).xp - before).toBe(WEEK_XP);
    expect(WEEK_XP).toBe(30);
  });

  it("puts each project task in To Do, In Progress or Completed", () => {
    const tasks = boardTasks(["Plan", "Build", "Test"], { ck: [0], ip: [1], ct: [{ id: "x", t: "Share it", s: "done" }] });
    expect(tasks.map((t) => t.s)).toEqual(["done", "doing", "todo", "done"]);
    expect(taskProgress(tasks)).toBe(50);
  });
});
