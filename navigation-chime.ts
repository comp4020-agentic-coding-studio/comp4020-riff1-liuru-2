/* Leaving a room in this hut costs you an error chime.
 *
 * The shrine was built script-free, and the point of the riff is that the one
 * script it now ships does nothing useful: click through to another page and
 * the machine tells you off for it. Every guard below exists so the joke
 * cannot cost anyone the page — if the audio fails, if the link is a
 * middle-click, if JavaScript never loads at all, the anchor is still an
 * anchor and the navigation still happens.
 */

import { playXpError } from "./xp-error-sound";

/** Long enough for both hits to land; short enough not to feel broken. */
const NAV_DELAY_MS = 420;

const STORAGE_KEY = "liuru:error-sounds";

/** The parts of a click that decide whether the browser owns it or we do. */
export type ClickIntent = {
  readonly button: number;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
  readonly defaultPrevented: boolean;
};

/** The parts of an anchor that decide where a click is going. */
export type LinkLike = {
  readonly href: string;
  readonly target: string;
  readonly download?: string;
};

/**
 * Where this click is headed, if it is the kind of click we chime for:
 * a plain left-click on a same-origin link to a *different* page.
 *
 * Returns `null` for everything else — modified clicks the user means to open
 * in a tab, downloads, `target` links, off-site links, and same-page anchors
 * (the nav's current-page link and any `#fragment`), because none of those is
 * "a link to another page".
 */
export function chimeTarget(link: LinkLike, here: URL, intent: ClickIntent): string | null {
  if (intent.defaultPrevented) return null;
  if (intent.button !== 0) return null;
  if (intent.metaKey || intent.ctrlKey || intent.shiftKey || intent.altKey) return null;
  if (link.download !== undefined && link.download !== "") return null;
  if (link.target !== "" && link.target !== "_self") return null;
  if (link.href === "") return null;

  let destination: URL;
  try {
    destination = new URL(link.href, here);
  } catch {
    return null;
  }

  if (destination.origin !== here.origin) return null;
  if (destination.pathname === here.pathname && destination.search === here.search) return null;

  return destination.href;
}

function readPreference(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    /* Private-mode Safari throws on access. Default to sound on. */
    return true;
  }
}

function writePreference(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    /* A visitor who can't be remembered still gets the sound this page. */
  }
}

/**
 * The control that lets a visitor turn the joke off, built here rather than in
 * the markup so no-JavaScript visitors aren't handed a button that can't do
 * anything.
 */
function buildToggle(doc: Document, enabled: boolean, onChange: (next: boolean) => void) {
  const wrap = doc.createElement("div");
  wrap.className = "sound-toggle";

  const button = doc.createElement("button");
  button.type = "button";
  button.className = "sound-btn";

  const label = doc.createElement("span");
  label.className = "sound-btn-label";

  const paint = (on: boolean) => {
    button.setAttribute("aria-pressed", String(on));
    label.textContent = on ? "🔊 error sounds: ON" : "🔇 error sounds: OFF";
  };

  paint(enabled);
  button.append(label);
  button.addEventListener("click", () => {
    const next = button.getAttribute("aria-pressed") !== "true";
    paint(next);
    onChange(next);
  });

  wrap.append(button);
  return wrap;
}

/**
 * Wire the chime into `doc`. Safe to call on a page with no header and safe to
 * call where Web Audio doesn't exist; in both cases the links keep working and
 * nothing else happens.
 */
export function installNavigationChime(doc: Document = document): void {
  const AudioCtx = window.AudioContext ?? window.webkitAudioContext;
  if (AudioCtx === undefined) return;

  let enabled = readPreference();
  let ctx: AudioContext | null = null;
  let navigating = false;

  const nav = doc.querySelector("header nav");
  nav?.after(
    buildToggle(doc, enabled, (next) => {
      enabled = next;
      writePreference(next);
      /* Chime once on the way *out* of silence, as a volume check. */
      if (next) chime();
    }),
  );

  function chime(): void {
    try {
      ctx ??= new AudioCtx();
      /* Browsers hand back a suspended context until a real gesture; every
         caller here is inside a click, so this resolves immediately. */
      if (ctx.state === "suspended") void ctx.resume();
      playXpError(ctx);
    } catch {
      /* No audio is a fine outcome. A stuck page is not. */
    }
  }

  doc.addEventListener("click", (event) => {
    if (!enabled || navigating) return;

    const link = (event.target as Element | null)?.closest?.("a[href]");
    if (!(link instanceof HTMLAnchorElement)) return;

    const target = chimeTarget(link, new URL(doc.location.href), event);
    if (target === null) return;

    /* Queue the navigation before making a sound, so a thrown oscillator
       can't strand the visitor on the page they tried to leave. */
    event.preventDefault();
    navigating = true;
    window.setTimeout(() => {
      doc.location.href = target;
    }, NAV_DELAY_MS);

    chime();
  });
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

/* Guarded so the spec can import `chimeTarget` in a plain Node environment
   without a DOM to install into. */
if (typeof document !== "undefined") installNavigationChime();
