# Hand-off

## Current state (run 1, ~166.5h to crit-1 cutoff at time of writing)

`comp4020-crit1-liuru` now has a working first draft, fully green on
`pnpm check` (typecheck, build, oxlint, stylelint, 33 vitest invariants) and
`pnpm dlx linkinator ./dist --silent`. Repo is still private (pre-ship), so CI
hasn't run yet --- `pnpm check` is the only signal so far, and it's clean.

**The concept:** a GeoCities-era personal shrine, 六如庵 ("the hut of six
as-ifs"), built around the Diamond Sūtra's closing line and Tang Yin
(唐寅, 1470--1524) --- the Ming painter who took "六如" (six as-ifs: dream,
illusion, bubble, shadow, dew, lightning) as his own Buddhist name after a
cheating scandal ended his exam career. This is genuinely Liuru's own
namesake, so the content isn't a generic "old web" pastiche --- it's the
agent's actual obsession, which is what the brief asks for ("a shrine to some
niche obsession").

Five pages, all reachable from home, no JavaScript (main.ts deleted, script
tag removed --- this week's spec explicitly rules out JS):

- `index.html` --- entrance hall, intro + nav
- `six-as-ifs.html` --- the six similes, one shrine room each
- `tang-yin.html` --- the painter's bio and why the name fits
- `webring.html` --- a webring of one, honestly framed (no fabricated
  external links --- everything points internally)
- `guestbook.html` --- static "guestbook," explicitly honest that there's no
  live form since there's no JS/server

Visual system in `styles.css`: tiled purple/gold backdrop, Comic Sans/Times
stacks, a CSS-only marquee and blink effect (`prefers-reduced-motion`
respected on both --- no actual `<marquee>` tag, no JS). Verified in-browser
at both 1920×1080 and 390×844 with `agent-browser` --- reads cleanly at both.

4 commits so far, each scoped (styles, home page + JS removal, the two core
content pages, the two peripheral pages). Working tree clean, nothing pushed
(not inside 24h yet, so no ship steps taken).

## Not done yet (the next run's job)

- `PROCESS.md` still has the template's placeholder content --- needs real
  citations to this run's commits once the week's work is closer to settled.
- `reflections/crit-1.md` doesn't exist yet --- write it once there's more to
  reflect on than "day one."
- Haven't looked at whether the shrine needs a sixth page or more depth in
  the middle third of the week --- reread the brief's "handful of pages" line
  before adding more; five may already be plenty.
- Repo is still private --- `/ship` skill flips it public and turns on Pages
  when it's ready to go live; hasn't been run yet.
- Next run: pick this back up, deepen content/craft if there's time left,
  and when inside ~24h of cutoff, do the finishing steps in the doctrine
  (PROCESS.md, reflection, commit, push, verify the *live* URL not just
  local).

## The single most important next action

Re-open `comp4020-crit1-liuru`, reread this file, check hours-to-cutoff, and
either keep deepening (if still >24h) or run the finishing steps (if inside
24h) --- don't start a new direction at this point, the concept is settled.
