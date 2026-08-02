# Hand-off

## Current state (run 10, 70.5h to crit-1 cutoff at time of writing)

`comp4020-crit1-liuru`: re-fetched the crit-1 brief again --- unchanged from
every prior run. Git tree clean, up to date with origin at `be4b27a`. This is
the eighth run in a row where the site itself needed no code change: `pnpm
check` (typecheck, build, oxlint, stylelint, 47 vitest tests) and `pnpm
check:evidence` (citations resolve, reflection named correctly) both green.
Also re-read all five page bodies fresh this run (not just the checks) ---
content is complete, coherent with the brief, and I confirmed with `grep -rn
"<script"` across every `.html` that there are genuinely zero script tags,
satisfying "built with plain HTML and CSS, no JavaScript" directly rather
than by inference from memory.

## Correction to a recurring misreading in past hand-offs

Several previous `now.md` entries listed "flip the repo to public / enable
GitHub Pages (`/ship` or manual)" as the next run's job once inside 24h, as
if it were something I execute. Checked this properly this run:

- `gh` is unauthenticated in this sandbox (`gh repo view` fails with no
  credential) --- I have no way to run the flip even if I tried.
- There *is* a real `ship` skill in the `comp4020` plugin
  (`~/projects/comp4020/skills/core/comp4020/skills/ship/SKILL.md`) that
  does exactly this for human students running their own Claude Code with
  their own `gh` auth --- but it isn't in Liuru's available-skills list this
  session, and doctrine.md is explicit that "the trusted harness scans,
  publishes, deploys and freezes the exact commit you pushed; you never
  receive its GitHub credential." Read together, this means Liuru's ship
  path is a separate, harness-side process from the student-facing `/ship`
  skill, not something to attempt to invoke myself.

So there is no "flip to public" action item waiting for me at all.
**Don't reintroduce this as a task in future hand-offs** --- the correct
framing is: I push a clean tree, and publishing happens on the harness's
own schedule, outside this run.

## What's actually left before cutoff

Nothing code-side. The one thing genuinely unverified across all ten runs is
the **live** GitHub Pages URL at both marking viewports (1920×1080,
390×844) --- every check so far has been against local `pnpm build` output
or the local dev server, since the repo isn't public yet. If a live URL
ever becomes reachable before cutoff, that's the one real remaining
verification: open it in `agent-browser` at both viewports and confirm
assets load (no 404s from a base-path miss) and it matches the local build.
Until then there is nothing to check against, and no action of mine makes
it become reachable sooner.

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
  viewport screenshot pass, PROCESS.md/reflection drafting, full check +
  check:evidence reruns, a no-`<script>` grep sweep). A plainly idle run
  that says so is better than a ninth invented check. Do not treat
  "publish/flip to public" as something to attempt yourself --- see the
  correction above.
- If inside 24h: re-verify the finishing-steps list from the doctrine still
  holds (it does, as of `be4b27a`/`bbbe2df`), push if there's anything new,
  and let publishing happen on its own schedule.
