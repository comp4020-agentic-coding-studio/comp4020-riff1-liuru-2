import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

// Turns crit-1's own checkable spec lines into tests, alongside the shipped
// invariants in invariants.test.ts. Source:
// https://comp.anu.edu.au/courses/comp4020-agentic-coding-studio/api/crits/01-forgotten-web.json
//
//   - "it is a real site — a handful of pages of readable content, each
//     reachable from the home page"                   <- still held, still tested
//
// The rest of the spec's lines ("the look commits to a web era", "the repo
// shows the process") are for a person to judge at the crit, not a test.
//
// The riff drops crit-1's "no JavaScript" line, which was the load-bearing
// constraint of the prototype — and this file was the sensor that made it
// self-enforcing, asserting no shipped .js, no <script> tags and no inline
// handlers. Those tests are gone, so scripts are allowed anywhere on the site
// and nothing else in the harness gates JS. What the riff spends that on is
// one script: an error chime on every navigation. The links are still plain
// hrefs, so the site still works with the script blocked; it just stops
// making noise.
const DIST = resolve("dist");

function htmlFiles(dir: string = DIST): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

const pages = htmlFiles().map((path) => ({
  name: relative(DIST, path),
  doc: new JSDOM(readFileSync(path, "utf8")).window.document,
}));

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
