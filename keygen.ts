/* 六如庵 — SIX-AS-IFS.XM
   The shrine's tune, in the manner of a 90s keygen: a tracker module, except
   there is no module file. Every voice is synthesised in the browser from
   pulse, saw, triangle and noise, sequenced sixteenth by sixteenth against the
   audio clock. Nothing is downloaded; the song is ~7kB of arithmetic.

   Three things this has to get right, and they are all era-appropriate:
   1. It autoplays. Modern browsers forbid that until the visitor gestures, so
      we try, and if the context stays suspended we arm every gesture we can
      listen for and start on the first one.
   2. It plays on EVERY page. This is a hand-built multi-page site, so each
      navigation is a fresh document and a fresh AudioContext. The step counter
      rides along in sessionStorage, so the tune resumes on the beat it left
      rather than restarting the intro five times.
   3. The visitor can shut it up, and the site remembers. localStorage keeps
      that "off" so the shrine never argues with you twice. */

const STORE_STEP = "liuru.keygen.step";
const STORE_MUTED = "liuru.keygen.muted";
const STORE_VOLUME = "liuru.keygen.volume";

const BPM = 132;
const STEPS_PER_BEAT = 4; // sixteenth notes
const STEP_SECONDS = 60 / BPM / STEPS_PER_BEAT;
const LOOP_STEPS = 128; // eight bars
const LOOKAHEAD_SECONDS = 0.12;
const TICK_MS = 25;
const VU_BARS = 14;

/** MIDI note number to hertz. */
function hz(note: number): number {
  return 440 * 2 ** ((note - 69) / 12);
}

// Cm - Ab - Eb - Bb, two bars each: the progression half the scene was built
// on. Roots are absolute MIDI, chord tones are what the arpeggio walks.
const CHORDS: { root: number; tones: number[] }[] = [
  { root: 36, tones: [48, 51, 55] }, // Cm
  { root: 32, tones: [44, 48, 51] }, // Ab
  { root: 39, tones: [51, 55, 58] }, // Eb
  { root: 34, tones: [46, 50, 53] }, // Bb
];

// C minor pentatonic, one octave up: the lead stays in it for the whole loop,
// so it lands on chord tones no matter which chord is under it.
const PENTA = [72, 75, 77, 79, 82];

// The lead motif, as a tracker would hold it: [step within the 32-step phrase,
// scale degree, length in steps].
const MOTIF: [number, number, number][] = [
  [0, 0, 3],
  [6, 2, 2],
  [10, 3, 4],
  [16, 4, 3],
  [19, 3, 1],
  [22, 2, 2],
  [26, 1, 6],
];

/** A pulse wave of the given duty cycle — the sound of the era. */
function pulseWave(context: AudioContext, duty: number): PeriodicWave {
  const partials = 24;
  const real = new Float32Array(partials);
  const imag = new Float32Array(partials);
  for (let n = 1; n < partials; n += 1) {
    imag[n] = (2 / (n * Math.PI)) * Math.sin(Math.PI * n * duty);
  }
  return context.createPeriodicWave(real, imag, { disableNormalization: false });
}

/** One shared noise buffer for the drums; regenerating it per hit is waste. */
function noiseBuffer(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * 0.5, context.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < channel.length; i += 1) channel[i] = Math.random() * 2 - 1;
  return buffer;
}

class Keygen {
  private readonly context: AudioContext;
  private readonly master: GainNode;
  private readonly analyser: AnalyserNode;
  private readonly dry: GainNode;
  private readonly echoIn: DelayNode;
  private readonly lead: PeriodicWave;
  private readonly bassWave: PeriodicWave;
  private readonly noise: AudioBuffer;
  private readonly spectrum: Uint8Array<ArrayBuffer>;

  private step = 0;
  private nextStepTime = 0;
  private ticker: number | undefined;

  constructor() {
    this.context = new AudioContext();
    const ctx = this.context;

    this.master = ctx.createGain();
    this.master.gain.value = 0;

    // A gentle ceiling: the tune is loud by design and this keeps the peaks
    // from clipping into fizz on laptop speakers.
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i += 1) {
      const x = (i / (curve.length - 1)) * 2 - 1;
      curve[i] = Math.tanh(x * 1.6) / Math.tanh(1.6);
    }
    shaper.curve = curve;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.72;
    this.spectrum = new Uint8Array(this.analyser.frequencyBinCount);

    this.master.connect(shaper).connect(this.analyser).connect(ctx.destination);

    // Every melodic voice runs through a dotted-eighth delay, because no tune
    // of this vintage was ever heard dry.
    const delay = ctx.createDelay(1);
    delay.delayTime.value = STEP_SECONDS * 3;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.34;
    const damp = ctx.createBiquadFilter();
    damp.type = "lowpass";
    damp.frequency.value = 2600;
    delay.connect(damp).connect(feedback).connect(delay);
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    delay.connect(wet).connect(this.master);
    this.dry = ctx.createGain();
    this.dry.connect(this.master);
    this.echoIn = delay;

    this.lead = pulseWave(ctx, 0.32);
    this.bassWave = pulseWave(ctx, 0.5);
    this.noise = noiseBuffer(ctx);
  }

  get running(): boolean {
    return this.ticker !== undefined;
  }

  /** Try to start. Resolves false when the browser is holding the gesture gate. */
  async start(fromStep: number, volume: number): Promise<boolean> {
    try {
      await this.context.resume();
    } catch {
      return false;
    }
    if (this.context.state !== "running") return false;

    if (this.ticker === undefined) {
      this.step = fromStep % LOOP_STEPS;
      this.nextStepTime = this.context.currentTime + 0.06;
      this.ticker = window.setInterval(() => this.schedule(), TICK_MS);
    }
    this.setVolume(volume, 0.9);
    return true;
  }

  stop(): void {
    this.setVolume(0, 0.25);
    if (this.ticker !== undefined) {
      window.clearInterval(this.ticker);
      this.ticker = undefined;
    }
  }

  setVolume(volume: number, seconds = 0.08): void {
    const now = this.context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(volume, now, Math.max(seconds / 3, 0.01));
  }

  /** Where the tune is, so the next page can pick it up. */
  get position(): number {
    return this.step % LOOP_STEPS;
  }

  levels(): Uint8Array<ArrayBuffer> {
    this.analyser.getByteFrequencyData(this.spectrum);
    return this.spectrum;
  }

  /** Schedule every step that falls inside the lookahead window. */
  private schedule(): void {
    while (this.nextStepTime < this.context.currentTime + LOOKAHEAD_SECONDS) {
      this.playStep(this.step % LOOP_STEPS, this.nextStepTime);
      this.step += 1;
      this.nextStepTime += STEP_SECONDS;
    }
  }

  private playStep(step: number, at: number): void {
    const bar = Math.floor(step / 16);
    const inBar = step % 16;
    const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
    const phraseStep = step % 32;
    const full = bar >= 2; // two bars of intro before the whole band arrives

    // Drums.
    if (inBar === 0 || inBar === 8 || (full && bar % 2 === 1 && inBar === 11)) {
      this.kick(at);
    }
    if (full && (inBar === 4 || inBar === 12)) this.snare(at);
    if (inBar % 2 === 0) this.hat(at, inBar === 14 ? 0.16 : 0.06);
    if (full && bar % 8 === 7 && inBar >= 12) this.snare(at, 0.5); // the fill

    // Bass: driving eighths, with the octave kick-up tracker bass always did.
    if (inBar % 2 === 0) {
      const octave = inBar === 6 || inBar === 14 ? 12 : 0;
      this.bass(chord.root + octave, at);
    }

    // Arpeggio: sixteenths through the chord, an octave higher every other bar.
    const tone = chord.tones[step % chord.tones.length];
    this.arp(tone + (bar % 2 === 0 ? 12 : 24), at, full ? 0.09 : 0.06);

    // Chord stabs.
    if (full && (inBar === 0 || inBar === 10)) this.stab(chord.tones, at);

    // Lead.
    if (full) {
      for (const [motifStep, degree, length] of MOTIF) {
        if (motifStep === phraseStep) this.melody(PENTA[degree], at, length * STEP_SECONDS);
      }
    }
  }

  private env(gain: GainNode, at: number, peak: number, decay: number, hold = 0.004): void {
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + hold);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + hold + decay);
  }

  private kick(at: number): void {
    const ctx = this.context;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(150, at);
    osc.frequency.exponentialRampToValueAtTime(46, at + 0.11);
    this.env(gain, at, 0.9, 0.18, 0.002);
    osc.connect(gain).connect(this.dry);
    osc.start(at);
    osc.stop(at + 0.24);
  }

  private snare(at: number, peak = 0.32): void {
    const ctx = this.context;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 1900;
    band.Q.value = 0.8;
    const gain = ctx.createGain();
    this.env(gain, at, peak, 0.13, 0.002);
    source.connect(band).connect(gain).connect(this.dry);
    source.start(at);
    source.stop(at + 0.2);
  }

  private hat(at: number, peak: number): void {
    const ctx = this.context;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const high = ctx.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 7200;
    const gain = ctx.createGain();
    this.env(gain, at, peak, peak > 0.1 ? 0.14 : 0.035, 0.001);
    source.connect(high).connect(gain).connect(this.dry);
    source.start(at);
    source.stop(at + 0.2);
  }

  private bass(note: number, at: number): void {
    const ctx = this.context;
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(this.bassWave);
    osc.frequency.value = hz(note);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, at);
    filter.frequency.exponentialRampToValueAtTime(420, at + 0.16);
    filter.Q.value = 6;
    const gain = ctx.createGain();
    this.env(gain, at, 0.3, 0.17);
    osc.connect(filter).connect(gain).connect(this.dry);
    osc.start(at);
    osc.stop(at + 0.24);
  }

  private arp(note: number, at: number, decay: number): void {
    const ctx = this.context;
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(this.lead);
    osc.frequency.value = hz(note);
    const gain = ctx.createGain();
    this.env(gain, at, 0.1, decay, 0.002);
    osc.connect(gain);
    gain.connect(this.dry);
    gain.connect(this.echoIn);
    osc.start(at);
    osc.stop(at + decay + 0.05);
  }

  private stab(tones: number[], at: number): void {
    const ctx = this.context;
    const gain = ctx.createGain();
    this.env(gain, at, 0.075, 0.3, 0.01);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 3200;
    gain.connect(filter).connect(this.dry);
    for (const tone of tones) {
      for (const detune of [-7, 7]) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = hz(tone + 12);
        osc.detune.value = detune;
        osc.connect(gain);
        osc.start(at);
        osc.stop(at + 0.34);
      }
    }
  }


  private melody(note: number, at: number, length: number): void {
    const ctx = this.context;
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(this.lead);
    // A short slide onto the note, and vibrato under it: the two tricks that
    // made a single-channel lead sound like it was played rather than typed.
    osc.frequency.setValueAtTime(hz(note - 2), at);
    osc.frequency.linearRampToValueAtTime(hz(note), at + 0.045);
    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 5.5;
    const vibratoDepth = ctx.createGain();
    vibratoDepth.gain.value = 6;
    vibrato.connect(vibratoDepth).connect(osc.detune);
    const gain = ctx.createGain();
    this.env(gain, at, 0.14, length, 0.012);
    osc.connect(gain);
    gain.connect(this.dry);
    gain.connect(this.echoIn);
    osc.start(at);
    vibrato.start(at);
    osc.stop(at + length + 0.1);
    vibrato.stop(at + length + 0.1);
  }
}

/* ------------------------------------------------------------------ plate */

function readNumber(store: Storage, key: string, fallback: number): number {
  const raw = Number(store.getItem(key));
  return Number.isFinite(raw) ? raw : fallback;
}

function wire(plate: HTMLElement): void {
  const toggleEl = plate.querySelector<HTMLButtonElement>("[data-keygen-toggle]");
  const sliderEl = plate.querySelector<HTMLInputElement>("[data-keygen-volume]");
  const statusEl = plate.querySelector<HTMLElement>("[data-keygen-status]");
  const meterEl = plate.querySelector<HTMLElement>("[data-keygen-vu]");
  if (!toggleEl || !sliderEl || !statusEl || !meterEl) return;
  const toggle = toggleEl;
  const slider = sliderEl;
  const status = statusEl;
  const meter = meterEl;

  plate.hidden = false;

  const bars: HTMLElement[] = [];
  for (let i = 0; i < VU_BARS; i += 1) {
    const bar = document.createElement("i");
    meter.append(bar);
    bars.push(bar);
  }

  const startVolume = readNumber(localStorage, STORE_VOLUME, 45);
  slider.value = String(startVolume);
  const gainOf = (): number => (Number(slider.value) / 100) * 0.85;

  let engine: Keygen | undefined;
  let frame = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function say(text: string, playing: boolean): void {
    status.textContent = text;
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.textContent = playing ? "■ STOP" : "▶ PLAY";
    plate.classList.toggle("keygen-playing", playing);
  }

  function paint(): void {
    if (!engine?.running) return;
    const levels = engine.levels();
    for (let i = 0; i < bars.length; i += 1) {
      // Skew the bins low: the interesting motion lives under ~4kHz.
      const bin = Math.floor((i / bars.length) ** 1.7 * 56) + 1;
      const value = levels[bin] / 255;
      bars[i].style.transform = `scaleY(${Math.max(0.05, value).toFixed(3)})`;
    }
    frame = window.requestAnimationFrame(paint);
  }

  function ensure(): Keygen {
    engine ??= new Keygen();
    return engine;
  }

  async function play(): Promise<boolean> {
    const keygen = ensure();
    const from = readNumber(sessionStorage, STORE_STEP, 0);
    const ok = await keygen.start(from, gainOf());
    if (!ok) {
      say("sound armed — click anywhere to let it in", false);
      return false;
    }
    localStorage.removeItem(STORE_MUTED);
    say("now playing · SIX-AS-IFS.XM", true);
    if (!reduceMotion) frame = window.requestAnimationFrame(paint);
    return true;
  }

  function halt(remember: boolean): void {
    if (engine) {
      sessionStorage.setItem(STORE_STEP, String(engine.position));
      engine.stop();
    }
    window.cancelAnimationFrame(frame);
    for (const bar of bars) bar.style.transform = "scaleY(0.05)";
    if (remember) localStorage.setItem(STORE_MUTED, "1");
    say("silence — the tune is as if a tune", false);
  }

  toggle.addEventListener("click", () => {
    if (engine?.running) halt(true);
    else void play();
  });

  slider.addEventListener("input", () => {
    localStorage.setItem(STORE_VOLUME, slider.value);
    if (engine?.running) engine.setVolume(gainOf());
  });

  // Hand the beat to the next page — pagehide fires where unload doesn't.
  window.addEventListener("pagehide", () => {
    if (engine?.running) sessionStorage.setItem(STORE_STEP, String(engine.position));
  });

  if (localStorage.getItem(STORE_MUTED)) {
    say("silence — press play when you're ready", false);
    return;
  }

  void play().then((started) => {
    if (started) return;
    // Autoplay was refused. Arm every gesture a browser will accept as consent
    // and take the first one.
    const events = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;
    const unlock = (): void => {
      for (const event of events) window.removeEventListener(event, unlock);
      void play();
    };
    for (const event of events) {
      window.addEventListener(event, unlock, { once: true, passive: true });
    }
  });
}

const plate = document.querySelector<HTMLElement>("[data-keygen]");
if (plate) wire(plate);
