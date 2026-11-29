import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { prefersReducedMotion } from "../lib/motion.js";

describe("prefersReducedMotion (#8)", () => {
  it("returns false for null and undefined", () => {
    expect(prefersReducedMotion(null)).toBe(false);
    expect(prefersReducedMotion(undefined)).toBe(false);
  });

  it("returns false when matches is false", () => {
    expect(prefersReducedMotion({ matches: false })).toBe(false);
  });

  it("returns true when matches is boolean true", () => {
    expect(prefersReducedMotion({ matches: true })).toBe(true);
  });

  it("returns false when matches is a truthy non-boolean", () => {
    expect(prefersReducedMotion({ matches: "true" })).toBe(false);
    expect(prefersReducedMotion({ matches: 1 })).toBe(false);
  });
});

describe("reduced-motion confetti wiring (#8)", () => {
  it("hides .confetti i in index.html under prefers-reduced-motion:reduce", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    const match = html.match(/@media\(prefers-reduced-motion:reduce\)\{[^\n]+\}/);
    expect(match).not.toBeNull();
    expect(match[0]).toContain(".confetti i");
    expect(match[0]).toContain("display:none");
  });

  it("guards spawnConfetti with reduceMotion before creating nodes in app.js", () => {
    const src = readFileSync(new URL("../app.js", import.meta.url), "utf8");
    expect(src).toContain("prefersReducedMotion(");
    expect(src).toContain("reduceMotion");
    expect(src).toMatch(/function spawnConfetti\(n\)\s*\{\s*if \(reduceMotion\) return;/);
  });
});
