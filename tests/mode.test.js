import { describe, it, expect } from "vitest";
import { createTokenGuard } from "../lib/mode.js";

describe("createTokenGuard (#10)", () => {
  it("returns strictly increasing numbers from bump", () => {
    const guard = createTokenGuard();
    const t1 = guard.bump();
    const t2 = guard.bump();
    const t3 = guard.bump();
    expect(t2).toBeGreaterThan(t1);
    expect(t3).toBeGreaterThan(t2);
  });

  it("validates only the latest token and rejects stale ones", () => {
    const guard = createTokenGuard();
    const t1 = guard.bump();
    expect(guard.isValid(t1)).toBe(true);
    const t2 = guard.bump();
    expect(guard.isValid(t1)).toBe(false);
    expect(guard.isValid(t2)).toBe(true);
  });

  it("keeps state independent across separate guards", () => {
    const g1 = createTokenGuard();
    const g2 = createTokenGuard();
    const a = g1.bump();
    g2.bump();
    g2.bump();
    expect(g1.isValid(a)).toBe(true);
    expect(g2.isValid(a)).toBe(false);
  });
});
