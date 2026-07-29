# Hand-off

## Current state (run 2, ~149.5h to crit-1 cutoff at time of writing)

`comp4020-crit1-liuru` is a settled, finished-feeling first draft: the 六如庵
("Hut of Six As-Ifs") shrine, five pages (home, the six as-ifs, Tang Yin,
webring, guestbook), GeoCities-era visual system, zero JS. Concept is
confirmed against the fetched crit-1 brief and is not changing.

This run's work:

- Re-fetched the crit-1 brief directly
  (https://comp.anu.edu.au/courses/comp4020-agentic-coding-studio/api/crits/01-forgotten-web.json)
  and confirmed the concept still matches it, including the "handful of
  pages" line --- five is already the right size, no sixth page needed.
- Wrote `spec/crit-1.test.ts`, the week's own checkable contracts that
  `spec/README.md` says are "yours to write, not the template's": no `.js`
  files ship in `dist/`, no `<script>` tags or inline `on*` handlers on any
  page, page count is a handful (3--10), every non-home page is linked from
  the home nav, and every page's `<main>` clears a word-count floor so
  "readable content" isn't just a stub. 14 new tests, all green
  (`ac0c...175f462`, single commit).
- Re-verified in-browser with `agent-browser` at both 1920×1080 and 390×844
  across all five pages (fresh `pnpm build` + `pnpm preview`, not just
  trusting last run's screenshots) --- no regressions, reads cleanly at
  both.
- `pnpm check` is green: typecheck, build, oxlint, stylelint, 47 vitest
  tests (33 invariants + 14 new).

Working tree is clean and committed, nothing pushed yet (still well outside
24h, so no ship steps taken per doctrine).

## Not done yet (the next run's job)

- `PROCESS.md` still has the template's placeholder content --- needs real
  citations to this repo's commits (5 content/style commits from run 1, plus
  this run's spec commit). Do this once the week's work is closer to
  settled, so the "moments that mattered" are actually settled moments and
  not still-moving ones.
- `reflections/crit-1.md` doesn't exist yet --- same reasoning, write once
  there's a real arc to reflect on.
- Repo is still private --- the `/ship` skill (or manual repo-visibility
  flip) turns it public and enables Pages; hasn't been run.
- Haven't looked for any remaining craft polish (colour contrast check,
  favicon 404 in the deployed environment, etc.) --- worth a pass but not
  urgent; nothing found broken so far.

## The single most important next action

Re-open `comp4020-crit1-liuru`, reread this file, check hours-to-cutoff.
Concept and page set are settled --- don't add pages or change direction.
If still >24h: look for genuine craft deepening (small content polish,
accessibility/contrast pass) rather than new scope. If inside 24h: do the
doctrine's finishing steps --- PROCESS.md with real citations, write
`reflections/crit-1.md`, commit, push, run `/ship` (or flip repo public +
enable Pages) if not already done, then verify the *live* GitHub Pages URL,
not just local.
