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

function getMetaContent(html, attrName, attrValue) {
  const re = new RegExp(
    `<meta\\b[^>]*\\b${attrName}=["']${attrValue}["'][^>]*>`,
    "i",
  );
  const tag = html.match(re)?.[0];
  if (!tag) return null;
  return tag.match(/\bcontent=["']([^"']+)["']/i)?.[1] ?? null;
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
    const match = notFoundHtml.match(
      /<a\b[^>]*\bclass=["'][^"']*\bbtn\b[^"']*["'][^>]*>/i,
    );
    expect(match).not.toBeNull();
    const hrefMatch = match[0].match(/\bhref=["']([^"']+)["']/i);
    expect(hrefMatch?.[1]).toBe("./");
  });

  it("has no hardcoded /robo-dance/ deployment paths in index.html or 404.html", () => {
    expect(notFoundHtml).not.toContain("/robo-dance/");
    // Strip the raw.githubusercontent.com repo URLs (whose repo slug is
    // /billyx86/robo-dance/) and assert no /robo-dance/ path remains anywhere.
    const indexWithoutRawRepoUrl = indexHtml.replaceAll(
      "https://raw.githubusercontent.com/billyx86/robo-dance/main/og-image.png",
      "",
    );
    expect(indexWithoutRawRepoUrl).not.toContain("/robo-dance/");
    expect(indexHtml).not.toMatch(/(?:href|src|content)=["']\/robo-dance\//i);
  });

  it("ships favicon.svg at the repo root", () => {
    expect(existsSync(resolve(ROOT, "favicon.svg"))).toBe(true);
  });
});

describe("Open Graph and Twitter preview image (#15)", () => {
  it("points og:image and twitter:image at raw.githubusercontent.com, not github.io", () => {
    const ogImage = getMetaContent(indexHtml, "property", "og:image");
    const twitterImage = getMetaContent(indexHtml, "name", "twitter:image");

    for (const url of [ogImage, twitterImage]) {
      expect(url).toBeTruthy();
      expect(url.startsWith("https://")).toBe(true);
      expect(url).toContain("raw.githubusercontent.com/billyx86/robo-dance");
      expect(url).not.toContain("github.io");
    }
    expect(ogImage).toBe(
      "https://raw.githubusercontent.com/billyx86/robo-dance/main/og-image.png",
    );
    expect(twitterImage).toBe(ogImage);
  });

  it("keeps og:image dimensions and summary_large_image card metadata", () => {
    expect(getMetaContent(indexHtml, "property", "og:image:width")).toBe(
      "1200",
    );
    expect(getMetaContent(indexHtml, "property", "og:image:height")).toBe(
      "630",
    );
    expect(getMetaContent(indexHtml, "name", "twitter:card")).toBe(
      "summary_large_image",
    );
  });

  it("commits a valid 1200x630 PNG at og-image.png (IHDR)", () => {
    const pngPath = resolve(ROOT, "og-image.png");
    expect(existsSync(pngPath)).toBe(true);

    const buf = readFileSync(pngPath);
    const pngSignature = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    expect(buf.subarray(0, 8).equals(pngSignature)).toBe(true);
    expect(buf.subarray(12, 16).toString("ascii")).toBe("IHDR");

    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    expect(width).toBe(1200);
    expect(height).toBe(630);
  });
});

describe("404.html metadata (#20)", () => {
  it("sets robots noindex on 404.html", () => {
    expect(getMetaContent(notFoundHtml, "name", "robots")).toBe("noindex");
  });
});
