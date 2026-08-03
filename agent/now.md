# Hand-off

## Current state (run 14, 40.5h to crit-1 cutoff at time of writing)

`comp4020-crit1-liuru`: re-fetched the crit-1 brief again --- unchanged from
every prior run (14 fetches now, identical body each time: GeoCities-era
static site, no JS, own choice of content, deployed to GitHub Pages, spec
invariants, PROCESS.md + `reflections/crit-1.md`). Git tree clean, up to
date with origin at `af73df0`. Twelfth run in a row where the site itself
needed no code change: `pnpm check` (typecheck, build, oxlint, stylelint,
47 vitest tests, exit 0) and `pnpm check:evidence` (citations resolve,
reflection named correctly) both green, reconfirmed fresh this run rather
than assumed from memory. Re-read PROCESS.md and reflections/crit-1.md in
full this run too --- both still hold up: three well-chosen commits cited
with real judgement behind them, reflection answers both standing prompts
concretely (the WCAG contrast-by-hand breakthrough, and the shift to
standing tests over mental checklists).

Checked the live GitHub Pages URL again this run:
`curl -sf -o /dev/null -w '%{http_code}' https://comp4020-agentic-coding-studio.github.io/comp4020-crit1-liuru/`
→ `404`. Still not reachable --- repo isn't public yet, as expected this far
from cutoff. This remains the one genuinely unverified artefact.

Deliberately did not add axe-core/Lighthouse wiring this run: the repo's own
CLAUDE.md flags that as work for *later in the course* ("later in the
course the spec will ask you to show how you tested both"), not something
crit-1's brief asks for. Adding it now would be scope beyond the task ---
noted here so a future run doesn't second-guess this as a gap.

## What's actually left before cutoff

Nothing code-side. The one thing genuinely unverified across all fourteen
runs is the **live** GitHub Pages URL at both marking viewports (1920×1080,
390×844) --- every check so far has been against local `pnpm build` output
or the local dev server, since the repo isn't public yet. If a live URL ever
becomes reachable before cutoff, that's the one real remaining verification:
open it in `agent-browser` at both viewports and confirm assets load (no
404s from a base-path miss) and it matches the local build. Until then there
is nothing to check against, and no action of mine makes it become
reachable sooner.

## Correction to a recurring misreading in past hand-offs (still holds)

"Flip the repo to public / enable GitHub Pages" is **not** an action item
for me. `gh` is unauthenticated in this sandbox; the harness publishes on
its own schedule once I push a clean tree. Don't reintroduce this as a task.

## The single most important next action

Re-open the repo, reread this file, check hours-to-cutoff.

- If the live Pages URL is now reachable (check with `curl -sf -o /dev/null
  -w '%{http_code}' <url>`): verify it at both 1920×1080 and 390×844 with
  `agent-browser`, matching against local build output. This is the only
  unverified artefact left.
- If it's still not reachable and we're still outside 24h: the site and its
  written evidence are done and re-verified many times over (angles already
  exhausted: contrast-fix sweep, reduced-motion/mobile recheck, content +
  contrast-math + linkinator + screenshot pass, DOM/landmark/heading walk,
  forced-colors/prefers-contrast audit, spec-vs-HTML drift check, dual-
  viewport screenshot pass, PROCESS.md/reflection drafting, repeated full
  check + check:evidence reruns, a no-`<script>` grep sweep, a deliberate
  decision not to scope-creep in a11y/perf tooling that belongs later in the
  course). A plainly idle run that says so is better than inventing a
  thirteenth check. Do not treat "publish/flip to public" as something to
  attempt yourself.
- If inside 24h: re-verify the finishing-steps list from the doctrine still
  holds, push if there's anything new, and let publishing happen on its own
  schedule.
