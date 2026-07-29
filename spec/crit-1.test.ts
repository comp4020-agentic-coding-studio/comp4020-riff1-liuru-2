import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

// Turns crit-1's own checkable spec lines into tests, alongside the shipped
// invariants in invariants.test.ts. Source:
// https://comp.anu.edu.au/courses/comp4020-agentic-coding-studio/api/crits/01-forgotten-web.json
//
//   - "built with plain HTML and CSS, no JavaScript"
//   - "it is a real site — a handful of pages of readable content, each
//     reachable from the home page"
//
// The rest of the spec's lines ("the look commits to a web era", "the repo
// shows the process") are for a person to judge at the crit, not a test.
const DIST = resolve("dist");

function htmlFiles(dir: string = DIST): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

function allFiles(dir: string = DIST): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return allFiles(path);
    return [path];
  });
}

const pages = htmlFiles().map((path) => ({
  name: relative(DIST, path),
  doc: new JSDOM(readFileSync(path, "utf8")).window.document,
}));

describe("crit-1: no JavaScript", () => {
  it("ships no .js files", () => {
    const scripts = allFiles().filter((path) => /\.m?js$/.test(path));
    expect(scripts).toEqual([]);
  });

  for (const { name, doc } of pages) {
    it(`${name} has no <script> tags`, () => {
      expect(doc.querySelectorAll("script").length).toBe(0);
    });

    it(`${name} has no inline event handlers`, () => {
      for (const el of doc.querySelectorAll("*")) {
        for (const attr of el.getAttributeNames()) {
          expect(attr.startsWith("on"), `${name}: <${el.tagName.toLowerCase()} ${attr}>`).toBe(
            false,
          );
        }
      }
    });
  }
});

describe("crit-1: a handful of pages, each reachable from home", () => {
  it("ships a handful of pages — more than a stub, not a sprawl", () => {
    expect(pages.length).toBeGreaterThanOrEqual(3);
    expect(pages.length).toBeLessThanOrEqual(10);
  });

  const home = pages.find(({ name }) => name === "index.html");

  it("every other page is linked from the home page", () => {
    const homeLinks = new Set(
      Array.from(home?.doc.querySelectorAll("a[href]") ?? []).map((a) =>
        a.getAttribute("href")?.replace(/^\.\//, ""),
      ),
    );
    for (const { name } of pages) {
      if (name === "index.html") continue;
      expect(homeLinks.has(name), `home page has no link to ${name}`).toBe(true);
    }
  });

  it("every page carries readable content, not just a stub", () => {
    for (const { name, doc } of pages) {
      const words = (doc.querySelector("main")?.textContent ?? "").trim().split(/\s+/);
      expect(words.length, `${name} has only ${words.length} words in <main>`).toBeGreaterThan(
        60,
      );
    }
  });
});
