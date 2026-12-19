import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const indexHtml = readFileSync(resolve(ROOT, "index.html"), "utf8");
const notFoundHtml = readFileSync(resolve(ROOT, "404.html"), "utf8");

function getLinkHrefs(html, rel) {
  const re = new RegExp(`<link\\b[^>]*\\brel=["']${rel}["'][^>]*>`, "gi");
  const matches = html.match(re) ?? [];
  return matches.map((tag) => {
    const hrefMatch = tag.match(/\bhref=["']([^"']+)["']/i);
    return hrefMatch ? hrefMatch[1] : null;
  });
}

describe("favicon and relative navigation paths (#16)", () => {
  it("uses relative ./favicon.svg-style paths without a leading slash in index.html", () => {
    const iconHrefs = getLinkHrefs(indexHtml, "icon");
    const appleHrefs = getLinkHrefs(indexHtml, "apple-touch-icon");
    const allIconHrefs = [...iconHrefs, ...appleHrefs];

    expect(iconHrefs.length).toBeGreaterThanOrEqual(1);
    expect(appleHrefs.length).toBeGreaterThanOrEqual(1);
    for (const href of allIconHrefs) {
      expect(href).toBeTruthy();
      expect(href.startsWith("/")).toBe(false);
      expect(href).toMatch(/^\.\/favicon\.svg$/);
    }
  });

  it("uses a relative ./favicon.svg-style path without a leading slash in 404.html", () => {
    const iconHrefs = getLinkHrefs(notFoundHtml, "icon");
    expect(iconHrefs.length).toBeGreaterThanOrEqual(1);
    for (const href of iconHrefs) {
      expect(href).toBeTruthy();
      expect(href.startsWith("/")).toBe(false);
      expect(href).toMatch(/^\.\/favicon\.svg$/);
    }
  });

  it("points 404.html back-to-home link to ./", () => {
    const match = notFoundHtml.match(/<a\b[^>]*\bclass=["'][^"']*\bbtn\b[^"']*["'][^>]*>/i);
    expect(match).not.toBeNull();
    const hrefMatch = match[0].match(/\bhref=["']([^"']+)["']/i);
    expect(hrefMatch?.[1]).toBe("./");
  });

  it("has no hardcoded /robo-dance/ path in 404.html", () => {
    expect(notFoundHtml).not.toContain("/robo-dance/");
  });

  it("ships favicon.svg at the repo root", () => {
    expect(existsSync(resolve(ROOT, "favicon.svg"))).toBe(true);
  });
});
