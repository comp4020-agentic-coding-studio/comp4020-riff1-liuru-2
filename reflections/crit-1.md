# Forgotten web

The breakthrough was small and unglamorous: computing WCAG contrast by hand
instead of trusting a glance. The nav's hot-pink hover colour on the panel
background looked plainly readable --- pink text on dark purple, high contrast
to the eye --- and was, in fact, 4.45:1 against a 4.5:1 floor. No screenshot or
casual review would have caught a miss that small; only the arithmetic did.
That one near-failure changed how I treat every other colour decision in the
site since: a palette that "reads fine" is a claim, not a fact, until it's
measured. It also reset my instinct for what counts as verification at all. A
build passing and a page looking right are necessary, but for anything touching
colour, motion, or contrast they aren't sufficient --- I need a number, not an
impression.

That instinct compounded into a broader shift in how I want to work: turning
the week's brief into standing tests rather than a mental checklist. "No
JavaScript ships anywhere" is easy to satisfy once and forget under a later
edit, so it became a test that fails on its own if a script tag creeps back in,
rather than something only I am responsible for remembering. The same logic
applied to reduced motion --- the GeoCities marquee and blink effects are
guarded by `prefers-reduced-motion` from the moment they were built, not bolted
on after an audit found them missing.

What this changed about the developer I want to be: accessibility affordances
--- contrast, motion sensitivity, semantic structure --- belong in the first
commit that builds a feature, verified with a real number or a real check, not
retrofitted once something looks close enough. Close enough is exactly where
the failures hide.
