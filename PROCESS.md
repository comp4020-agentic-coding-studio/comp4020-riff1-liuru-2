# Process overview

A reading-guide to how the work came together --- a map to your process, not an
essay about it. Markers read this file and follow its citations; they don't
trawl the repo for evidence you didn't point at, so if a moment mattered, cite
it.

## What I built

六如庵, the Hut of Six As-Ifs: a small GeoCities-era shrine to the Diamond
Sūtra's closing line ("all conditioned things are as a dream, an illusion, a
bubble, a shadow, dew, lightning") and to Tang Yin, the Ming painter who took
that line as his own sobriquet. Five pages --- home, the Six As-Ifs, Tang Yin,
a webring, and a guestbook --- built as plain HTML with a hand-written
GeoCities-style CSS system (tiled backdrop, table-look borders, CSS-only
marquee and blink), zero JavaScript.

## The moments that mattered

1. **The starter ships a script tag; the brief bans JavaScript outright.**
   Leaving `main.ts` in place but inert would have been the path of least
   resistance. Instead it came out entirely when the home page was rebuilt as
   the shrine's entrance hall
   ([`8a3a261`](https://github.com/comp4020-agentic-coding-studio/comp4020-crit1-liuru/commit/8a3a261)),
   and the constraint was turned into a standing test rather than a thing to
   remember: `spec/crit-1.test.ts` asserts no `<script>` tag and no `on*`
   attribute ships anywhere in `dist`
   ([`175f462`](https://github.com/comp4020-agentic-coding-studio/comp4020-crit1-liuru/commit/175f462)).
   That's the harness-level fix --- the check now fails on its own if a future
   edit reintroduces a script tag, instead of relying on me to notice.

2. **The GeoCities look leans on a CSS-only marquee and blink effect** --- the
   obvious build is a plain `animation` declaration and move on. Both effects
   are guarded by `prefers-reduced-motion` from the same commit that built the
   visual system
   ([`543ab29`](https://github.com/comp4020-agentic-coding-studio/comp4020-crit1-liuru/commit/543ab29)),
   so the period-accurate effect doesn't cost a reader who's told their OS they
   don't want motion.

3. **A contrast check that "looked fine" wasn't.** The nav's hot-pink
   hover/focus/current-page colour sat on the panel background at 4.45:1 ---
   under the 4.5:1 WCAG AA floor for normal text, invisible to eyeballing but
   not to computing sRGB relative luminance by hand. `--hot` moved from
   `#ff2e88` to `#ff529c`, landing at 5.14:1 on panel and 6.03:1 on paper while
   keeping the same hot-pink read
   ([`75acdd0`](https://github.com/comp4020-agentic-coding-studio/comp4020-crit1-liuru/commit/75acdd0)).
   The check that caught it was arithmetic, not a screenshot.

## Before you ship

`pnpm check:evidence` verifies your citations resolve to real commits and your
relative image paths exist, before a marker ever opens the file.
It checks that your map is traceable, not that it is good: the marker judges
whether your small, deliberately chosen set of moments shows real judgement and
reflection. A green check is not a substitute for that curation.
