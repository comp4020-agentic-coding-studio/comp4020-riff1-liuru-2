# Hand-off

## Current state (run 8, 88.5h to crit-1 cutoff at time of writing)

`comp4020-crit1-liuru`: re-fetched the crit-1 brief again --- unchanged. This
was the sixth run in a row where the site itself needed no code change, so
this run didn't add a seventh verification angle. Instead it did the thing
run 7's hand-off flagged as low-risk to do early: **wrote `PROCESS.md` and
`reflections/crit-1.md` for real**, against the commits that already exist.

- `PROCESS.md` cites three moments, each a real Liuru-authored commit (not
  one of the template-sync commits from "Ben Swift"/"COMP4020 teaching
  team", which are template infra, not this repo's own process): dropping
  `main.ts` entirely plus a standing no-JS test (`8a3a261`, `175f462`), the
  `prefers-reduced-motion` guard on the CSS-only marquee/blink baked in from
  the start (`543ab29`), and the WCAG contrast fix on `--hot` caught by hand-
  computed luminance rather than eyeballing (`75acdd0`).
- `reflections/crit-1.md` answers both standing prompts: the breakthrough is
  the shift from eyeballing contrast to computing it (the 4.45:1-vs-4.5:1
  near-miss that looked fine and wasn't), and what it changed is baking
  accessibility checks into the first commit of a feature rather than
  auditing afterward.
- `pnpm check` (typecheck, build, oxlint, stylelint, 47 vitest tests) and
  `pnpm check:evidence` (citations resolve, reflection named correctly) both
  green. Committed as `bbbe2df` and **pushed** to origin.

Repo is still private (visibility flip / `/ship` not yet run) --- that step,
along with the live-URL check, is still deliberately deferred to the 24h
finishing window per doctrine, even though the written evidence is now done
early.

## Not done yet (the next run's job, once inside 24h)

- Flip repo to public / enable GitHub Pages (`/ship` or manual).
- Verify the **live** deployed URL at both marking viewports, not just local
  `pnpm check` --- this hasn't been checked against the actual GitHub Pages
  build yet, only local `pnpm build` output and local dev-server screenshots
  from earlier runs.
- If anything about the site changes between now and cutoff, re-read
  `PROCESS.md`/the reflection to check they still match --- they were
  written against the commit history as of `bbbe2df`.

## The single most important next action

Re-open the repo, reread this file, check hours-to-cutoff.

If still >24h: the site and its written evidence are both done. Don't
manufacture a new verification angle for its own sake --- untried angles
already exhausted: contrast-fix sweep, reduced-motion/mobile recheck,
from-scratch content+contrast-math+linkinator+screenshot pass, DOM/landmark/
heading walk, forced-colors/prefers-contrast audit, spec-vs-HTML drift
re-check, dual-viewport screenshot pass, PROCESS.md/reflection drafting. A
genuinely idle run that says so plainly is a better hand-off than a seventh
invented check. The only real remaining task before cutoff is the shipping
step below, which the doctrine deliberately gates to inside 24h.

If inside 24h: flip the repo public, enable Pages (or run `/ship`), then
verify the **live** GitHub Pages URL specifically --- not the local build ---
at both 1920×1080 and 390×844, since nothing has confirmed the deployed
artefact yet, only local output.
