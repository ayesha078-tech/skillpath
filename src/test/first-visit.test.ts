import { describe, expect, it } from "vitest";
import { defS, freshStart, heroKind, inProgress, needsWelcome, newProfile } from "@/lib/skillpath";

describe("first visit on a device", () => {
  it("asks for a name when nothing is saved, and not after one is given", () => {
    const S = defS();
    expect(needsWelcome(S)).toBe(true);
    S.p = newProfile("  Ayesha ");
    expect(S.p.name).toBe("Ayesha");
    expect(needsWelcome(S)).toBe(false);
  });

  it("shows no skill as in progress until the learner completes a lesson", () => {
    const S = defS();
    expect(inProgress(S)).toEqual([]);
    S.les["py:0:0"] = "2026-12-09";
    expect(inProgress(S).map((k) => k.id)).toEqual(["py"]);
  });

  it("gives a new name a blank start even if the device has leftover progress", () => {
    const old = defS();
    old.th = "light";
    old.les["web:0:0"] = "2026-12-01";
    old.mis["m1"] = "2026-12-01";
    const S = freshStart(old, "Umer");
    expect(S.p?.name).toBe("Umer");
    expect(inProgress(S)).toEqual([]);
    expect(S.les).toEqual({});
    expect(S.mis).toEqual({});
    expect(S.th).toBe("light");
  });

  it("shows the boy picture for a boy, the girl picture for a girl or when nothing was chosen", () => {
    expect(heroKind(freshStart(defS(), "Umer", [], "boy").p)).toBe("boy");
    expect(heroKind(freshStart(defS(), "Ayesha", [], "girl").p)).toBe("girl");
    expect(heroKind(newProfile("Old learner"))).toBe("girl");
    expect(heroKind(null)).toBe("girl");
  });
});
