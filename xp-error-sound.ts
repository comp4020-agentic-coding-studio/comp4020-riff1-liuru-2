/* The Windows XP error chime, synthesised.
 *
 * Microsoft's actual `Windows XP Critical Stop.wav` is not ours to ship, so
 * this rebuilds its shape from oscillators instead: two struck-bell hits, the
 * second a fourth below the first, each with the inharmonic partials that make
 * a bell sound struck rather than blown. No binary asset means nothing to
 * 404 on the deployed path, and the whole sound stays readable as code.
 */

/** One struck-bell hit: when it lands, and what pitch it lands on. */
export type Hit = { readonly at: number; readonly freq: number };

/* D#5 down to A#4 — a falling fourth, the interval every operating system of
   the era reached for to mean "no". */
export const HITS: readonly Hit[] = [
  { at: 0, freq: 622.25 },
  { at: 0.135, freq: 466.16 },
];

/* Ratios of a struck bar: the 2.76 partial is what stops this reading as a
   flute. Gains fall off as the ratio climbs, as they do on a real bar. */
const PARTIALS: readonly { readonly ratio: number; readonly gain: number }[] = [
  { ratio: 1, gain: 0.5 },
  { ratio: 2.01, gain: 0.22 },
  { ratio: 2.76, gain: 0.11 },
];

const ATTACK = 0.004;
const DECAY = 0.42;
const STRIKE = 0.02;

/** How long the whole chime takes, including the tail of the last hit. */
export const DURATION = HITS[HITS.length - 1].at + DECAY;

/** A short noise burst, the "tick" of something hard hitting the bar. */
function strikeNoise(ctx: BaseAudioContext, at: number, out: AudioNode): void {
  const frames = Math.max(1, Math.floor(ctx.sampleRate * STRIKE));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    samples[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }

  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 2600;
  band.Q.value = 0.8;

  const gain = ctx.createGain();
  gain.gain.value = 0.16;

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(band).connect(gain).connect(out);
  source.start(at);
}

/** One bell hit: every partial, plus its strike. */
function ring(ctx: BaseAudioContext, hit: Hit, startedAt: number, out: AudioNode): void {
  const at = startedAt + hit.at;

  for (const { ratio, gain: peak } of PARTIALS) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = hit.freq * ratio;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(peak, at + ATTACK);
    /* exponentialRamp can't reach zero, so decay to near-silence and stop. */
    env.gain.exponentialRampToValueAtTime(0.0001, at + DECAY);

    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + DECAY);
  }

  strikeNoise(ctx, at, out);
}

/**
 * Schedule the chime on `ctx`, quiet enough not to startle anyone who left
 * their volume where a 2003 site would have found it.
 */
export function playXpError(ctx: BaseAudioContext, volume = 0.5): void {
  const master = ctx.createGain();
  master.gain.value = volume;
  master.connect(ctx.destination);

  const startedAt = ctx.currentTime + 0.01;
  for (const hit of HITS) ring(ctx, hit, startedAt, master);
}
