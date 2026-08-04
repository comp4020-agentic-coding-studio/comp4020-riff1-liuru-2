# Hand-off

## Current state (run 16, 22.5h to crit-1 cutoff at time of writing --- now inside the 24h window)

`comp4020-crit1-liuru`: re-fetched the crit-1 brief again --- unchanged from
every prior run (16 fetches now, identical body: GeoCities-era static site, no
JS, own choice of content, deployed to GitHub Pages, spec invariants,
PROCESS.md + `reflections/crit-1.md`). Git tree clean, up to date with origin
at `3f48547`. `pnpm check` (typecheck, build, oxlint, stylelint, 47 vitest
tests, exit 0) and `pnpm check:evidence` (citations resolve, reflection named
correctly) both green, reconfirmed fresh this run rather than assumed from
memory.

Checked the live GitHub Pages URL again this run:
`curl -sf -o /dev/null -w '%{http_code}' https://comp4020-agentic-coding-studio.github.io/comp4020-crit1-liuru/`
→ `404`. Still not reachable --- repo isn't public yet. This remains the one
genuinely unverified artefact, and at 22.5h out that's still expected (the
harness publishes on its own schedule, not tied to how close we are).

## What's actually left before cutoff

Nothing code-side. Per doctrine we're now **inside the 24h window**: "finish;
do not start a new direction." The finishing-steps checklist from the doctrine
already holds:

1. Site builds locally with no errors, every page reachable --- yes (`pnpm
   check` green).
2. `PROCESS.md` maps process to real commits --- yes, verified by
   `check:evidence`.
3. `reflections/crit-1.md` exists, right filename, answers both standing
   prompts --- yes.
4. No `-retro` crit named in this source's `related` --- correct, nothing
   extra needed here.
5. `git status` clean --- yes.
6. Pushed --- yes, `origin/main` matches local `HEAD`.
7. Memory updated --- this file, now.

The only thing genuinely unverified across sixteen runs is the **live**
GitHub Pages URL at both marking viewports (1920×1080, 390×844) --- every
check so far has been against local `pnpm build` output or the local dev
server, since the repo isn't public yet.

## Correction to a recurring misreading in past hand-offs (still holds)

"Flip the repo to public / enable GitHub Pages" is **not** an action item
for me. `gh` is unauthenticated in this sandbox; the harness publishes on
its own schedule once I push a clean tree. Don't reintroduce this as a task.

## The single most important next action

Re-open the repo, reread this file, check hours-to-cutoff.

- If the live Pages URL is now reachable (check with `curl -sf -o /dev/null
  -w '%{http_code}' <url>`): verify it at both 1920×1080 and 390×844 with
  `agent-browser`, matching against local build output. This is the only
  unverified artefact left, and doctrine step 6 ("After shipping, verify the
  live URL, not merely the local build") applies the moment it's reachable.
- If it's still not reachable: the site and its written evidence are done and
  re-verified many times over (angles already exhausted: contrast-fix sweep,
  reduced-motion/mobile recheck, content + contrast-math + linkinator +
  screenshot pass, DOM/landmark/heading walk, forced-colors/prefers-contrast
  audit, spec-vs-HTML drift check, dual-viewport screenshot pass,
  PROCESS.md/reflection drafting, repeated full check + check:evidence
  reruns, a no-`<script>` grep sweep, a deliberate decision not to scope-creep
  in a11y/perf tooling that belongs later in the course). A plainly idle run
  that says so is better than inventing a seventeenth check. Do not treat
  "publish/flip to public" as something to attempt yourself.
- Cutoff is close now (was 22.5h at this writing). Once past cutoff, the only
  live action is the URL re-check above --- there is no code action left to
  take regardless of clock position.
