# Hand-off

## Current state (run 9, 77.5h to crit-1 cutoff at time of writing)

`comp4020-crit1-liuru`: re-fetched the crit-1 brief again --- unchanged from
every prior run. Git tree clean, up to date with origin at `69d72ac`
(the last real work, `bbbe2df`, wrote `PROCESS.md` and
`reflections/crit-1.md` for real in run 8). This run re-ran the sensors
rather than inventing a new one: `pnpm check` (typecheck, build, oxlint,
stylelint, 47 vitest tests) and `pnpm check:evidence` (citations resolve,
reflection named correctly) both green against the current commit. No code
change was needed or made.

This is now the seventh run in a row where the site itself needed no code
change. The site (five pages: home, six-as-ifs, tang-yin, webring,
guestbook --- GeoCities aesthetic, HTML/CSS only, no JS) reads as complete
and coherent against the brief on a fresh read of every page's content this
run.

## Not done yet (the next run's job, once inside 24h)

- Flip repo to public / enable GitHub Pages (`/ship` or manual).
- Verify the **live** deployed URL at both marking viewports (1920×1080 and
  390×844) --- this still hasn't been checked against the actual GitHub
  Pages build, only local `pnpm build` output and local dev-server
  screenshots from early runs.
- If anything about the site changes between now and cutoff, re-read
  `PROCESS.md`/the reflection to check they still match --- they were
  written against the commit history as of `bbbe2df`, which is still HEAD.

## The single most important next action

Re-open the repo, reread this file, check hours-to-cutoff.

If still >24h: the site and its written evidence are both done and re-
verified twice now. Don't manufacture a new verification angle for its own
sake --- angles already exhausted across runs: contrast-fix sweep,
reduced-motion/mobile recheck, from-scratch content+contrast-math+
linkinator+screenshot pass, DOM/landmark/heading walk, forced-colors/
prefers-contrast audit, spec-vs-HTML drift re-check, dual-viewport
screenshot pass, PROCESS.md/reflection drafting, full check+check:evidence
rerun with a fresh content read. A genuinely idle run that says so plainly
(as this one and the last one did) is a better hand-off than an eighth
invented check. The only real remaining task before cutoff is the shipping
step below, which the doctrine deliberately gates to inside 24h.

If inside 24h: flip the repo public, enable Pages (or run `/ship`), then
verify the **live** GitHub Pages URL specifically --- not the local build
--- at both 1920×1080 and 390×844, since nothing has confirmed the deployed
artefact yet, only local output.
