/**
 * Privacy-first procedural Web Audio engine for 2026 Jira Wrapped.
 * Zero external audio files, zero network calls, 100% CSP-safe.
 *
 * Soundtrack: "Velvet French Touch" (~120 BPM)
 *   - 4-bar sunlit progression: Fmaj9 -> G6 -> Em7 -> Am9
 *   - Sidechain-pumped warm detuned pad + round mono bass + 4-on-the-floor kick,
 *     crisp offbeat hats, muted clap/rim on 2 & 4, and delicate EP shimmer notes.
 *
 * UI Micro-SFX (6 crisp debounced triggers):
 *   1. playNavNext()
 *   2. playNavBack()
 *   3. playSparkleChime()
 *   4. playHoverPop()
 *   5. playToggleClick()
 *   6. playExportShutter()
 */

const STORAGE_KEY = 'jira-wrapped-2026-muted';
const BPM = 120;
const SIXTEENTH_SEC = 60 / BPM / 4; // 0.125s
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.1;
const TOTAL_STEPS = 64; // 4 bars × 16 sixteenth notes

// Fmaj9 -> G6 -> Em7 -> Am9
const CHORDS: Array<{
  bassRoot: number;
  bassFifth: number;
  pad: number[];
  sparkle: number[];
}> = [
  {
    bassRoot: 87.31, // F2
    bassFifth: 130.81, // C3
    pad: [174.61, 220.0, 261.63, 329.63, 392.0], // F3 A3 C4 E4 G4
    sparkle: [523.25, 659.25, 783.99], // C5 E5 G5
  },
  {
    bassRoot: 98.0, // G2
    bassFifth: 146.83, // D3
    pad: [196.0, 246.94, 293.66, 329.63, 392.0], // G3 B3 D4 E4 G4
    sparkle: [587.33, 659.25, 783.99], // D5 E5 G5
  },
  {
    bassRoot: 82.41, // E2
    bassFifth: 123.47, // B2
    pad: [164.81, 196.0, 246.94, 293.66, 392.0], // E3 G3 B3 D4 G4
    sparkle: [587.33, 739.99, 783.99], // D5 F#5 G5
  },
  {
    bassRoot: 110.0, // A2
    bassFifth: 164.81, // E3
    pad: [220.0, 261.63, 329.63, 392.0, 493.88], // A3 C4 E4 G4 B4
    sparkle: [659.25, 783.99, 987.77], // E5 G5 B5
  },
];

// Syncopated French-touch bassline pattern per 16-step bar
const BASS_PATTERN: Record<number, { mult: number; dur: number; vel: number }> = {
  0: { mult: 1, dur: 0.24, vel: 0.92 },
  3: { mult: 1, dur: 0.14, vel: 0.65 },
  6: { mult: 2, dur: 0.16, vel: 0.56 }, // octave bounce
  8: { mult: 1, dur: 0.24, vel: 0.88 },
  11: { mult: 0, dur: 0.14, vel: 0.62 }, // fifth sentinel (mult 0)
  14: { mult: 2, dur: 0.16, vel: 0.58 }, // octave turnaround
};

function readInitialMuted(): boolean {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // Ignore storage errors (private browsing / restricted iframes)
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

function persistMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(muted));
  } catch {
    // Ignore storage errors
  }
}

class VelvetAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sidechainGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;

  private muted: boolean = typeof window !== 'undefined' ? readInitialMuted() : false;
  private wantsMusic = false; // Whether StoryPlayer/app wants soundtrack active
  private tabHidden = false;
  private isSchedulerRunning = false;
  private lastHoverTime = 0;
  private lastSparkleTime = 0;
  private listeners = new Set<() => void>();

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn());
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicActive(): boolean {
    return !this.muted && this.wantsMusic && !this.tabHidden && this.isSchedulerRunning;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master chain: masterGain -> compressor -> gentle tone shaping -> destination
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(this.muted ? 0.0001 : 0.72, ctx.currentTime);

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(3, ctx.currentTime);
    compressor.attack.setValueAtTime(0.008, ctx.currentTime);
    compressor.release.setValueAtTime(0.18, ctx.currentTime);

    const highShelf = ctx.createBiquadFilter();
    highShelf.type = 'highshelf';
    highShelf.frequency.setValueAtTime(3200, ctx.currentTime);
    highShelf.gain.setValueAtTime(-1.2, ctx.currentTime);

    const masterLp = ctx.createBiquadFilter();
    masterLp.type = 'lowpass';
    masterLp.frequency.setValueAtTime(10200, ctx.currentTime);
    masterLp.Q.setValueAtTime(0.6, ctx.currentTime);

    masterGain.connect(compressor);
    compressor.connect(highShelf);
    highShelf.connect(masterLp);
    masterLp.connect(ctx.destination);

    // Music bus (faded smoothly over ~500ms)
    const musicGain = ctx.createGain();
    musicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    musicGain.connect(masterGain);

    // Sidechain ducking bus for pads & sparkle layer
    const sidechainGain = ctx.createGain();
    sidechainGain.gain.setValueAtTime(1, ctx.currentTime);
    sidechainGain.connect(musicGain);

    // Dedicated SFX bus (always crisp, never ducked by sidechain)
    const sfxGain = ctx.createGain();
    sfxGain.gain.setValueAtTime(0.58, ctx.currentTime);
    sfxGain.connect(masterGain);

    // Pre-bake reusable white noise buffer for hats/claps/shutter
    const bufferSize = Math.floor(ctx.sampleRate * 0.4);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.masterGain = masterGain;
    this.musicGain = musicGain;
    this.sidechainGain = sidechainGain;
    this.sfxGain = sfxGain;
    this.noiseBuffer = buffer;
    return ctx;
  }

  /**
   * Must be called inside a user gesture handler (Start Wrapped, Try Demo Data, or Sound toggle).
   */
  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    this.syncPlaybackState();
  }

  public startMusic(): void {
    this.wantsMusic = true;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended' && !this.muted && !this.tabHidden) {
      void ctx.resume().catch(() => {});
    }
    this.syncPlaybackState();
  }

  public stopMusic(): void {
    this.wantsMusic = false;
    this.syncPlaybackState();
  }

  public setMuted(muted: boolean, fromUserGesture = true): void {
    this.muted = muted;
    persistMuted(muted);

    if (fromUserGesture && !muted) {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(muted ? 0.0001 : 0.72, now + 0.14);
    }

    this.syncPlaybackState();
    this.emit();
  }

  public toggleMute(): boolean {
    const next = !this.muted;
    this.setMuted(next, true);
    if (!next) {
      this.playToggleClick();
    }
    return next;
  }

  public setTabHidden(hidden: boolean): void {
    this.tabHidden = hidden;
    this.syncPlaybackState();
  }

  private syncPlaybackState(): void {
    const shouldPlay = this.wantsMusic && !this.muted && !this.tabHidden && Boolean(this.ctx);

    if (shouldPlay && this.ctx && this.musicGain) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(Math.max(0.0001, this.musicGain.gain.value), now);
      // Smooth ~500ms fade-in
      this.musicGain.gain.linearRampToValueAtTime(0.32, now + 0.5);

      if (!this.isSchedulerRunning) {
        this.isSchedulerRunning = true;
        this.nextNoteTime = now + 0.04;
        this.schedulerTimer = window.setInterval(() => this.schedulerTick(), LOOKAHEAD_MS);
      }
    } else if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(Math.max(0.0001, this.musicGain.gain.value), now);
      // Smooth ~480ms fade-out
      this.musicGain.gain.linearRampToValueAtTime(0.0001, now + 0.48);

      if (this.isSchedulerRunning) {
        this.isSchedulerRunning = false;
        if (this.schedulerTimer !== null) {
          window.clearInterval(this.schedulerTimer);
          this.schedulerTimer = null;
        }
      }
    }

    this.emit();
  }

  private schedulerTick(): void {
    if (!this.ctx || !this.isSchedulerRunning) return;
    while (this.nextNoteTime < this.ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      this.scheduleStep(this.currentStep, this.nextNoteTime);
      this.nextNoteTime += SIXTEENTH_SEC;
      this.currentStep = (this.currentStep + 1) % TOTAL_STEPS;
    }
  }

  private scheduleStep(step: number, time: number): void {
    const barIndex = Math.floor(step / 16) % CHORDS.length;
    const stepInBar = step % 16;
    const chord = CHORDS[barIndex];

    // 1. Warm French-touch detuned pad once per bar (routed through sidechain)
    if (stepInBar === 0) {
      this.schedulePad(chord.pad, time, SIXTEENTH_SEC * 16 + 0.08);
    }

    // 2. Classic quarter-note sidechain pump on pads/shimmer
    if (stepInBar % 4 === 0) {
      this.scheduleSidechainPump(time);
      this.scheduleKick(time);
    }

    // 3. Round mono bassline with syncopated bounce
    const bassHit = BASS_PATTERN[stepInBar];
    if (bassHit) {
      const freq = bassHit.mult === 0 ? chord.bassFifth : chord.bassRoot * bassHit.mult;
      this.scheduleBass(freq, time, bassHit.dur, bassHit.vel);
    }

    // 4. Crisp offbeat hi-hat + gentle ghost shimmer
    if (stepInBar % 4 === 2) {
      this.scheduleHat(time, 0.2, 0.07);
    } else if (stepInBar % 4 === 3 && (stepInBar === 7 || stepInBar === 15)) {
      this.scheduleHat(time, 0.07, 0.032);
    }

    // 5. Light muted clap / rim accent on beats 2 & 4
    if (stepInBar === 4 || stepInBar === 12) {
      this.scheduleClapRim(time);
    }

    // 6. Delicate sunlit EP sparkle accents
    if (stepInBar === 2) {
      this.scheduleSparklePluck(chord.sparkle[0], time, 0.045);
    } else if (stepInBar === 10) {
      this.scheduleSparklePluck(chord.sparkle[1], time, 0.04);
    } else if (stepInBar === 14 && barIndex % 2 === 1) {
      this.scheduleSparklePluck(chord.sparkle[2], time, 0.038);
    }
  }

  private scheduleSidechainPump(time: number): void {
    if (!this.sidechainGain) return;
    const g = this.sidechainGain.gain;
    g.setValueAtTime(0.24, time);
    g.exponentialRampToValueAtTime(0.98, time + 0.36);
  }

  private schedulePad(notes: number[], time: number, dur: number): void {
    if (!this.ctx || !this.sidechainGain) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1080, time);
    filter.frequency.linearRampToValueAtTime(1480, time + dur * 0.42);
    filter.frequency.linearRampToValueAtTime(980, time + dur);
    filter.Q.setValueAtTime(1.1, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.38 / notes.length, time + 0.09);
    env.gain.setValueAtTime(0.34 / notes.length, time + dur - 0.16);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    filter.connect(env);
    env.connect(this.sidechainGain);

    notes.forEach((freq, idx) => {
      const oscTri = ctx.createOscillator();
      oscTri.type = 'triangle';
      oscTri.frequency.setValueAtTime(freq, time);
      oscTri.detune.setValueAtTime((idx - 2) * 3.5, time);

      const oscSaw = ctx.createOscillator();
      oscSaw.type = 'sawtooth';
      oscSaw.frequency.setValueAtTime(freq, time);
      oscSaw.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 6, time);

      const sawMix = ctx.createGain();
      sawMix.gain.setValueAtTime(0.22, time);

      oscTri.connect(filter);
      oscSaw.connect(sawMix);
      sawMix.connect(filter);

      oscTri.start(time);
      oscSaw.start(time);
      oscTri.stop(time + dur + 0.05);
      oscSaw.stop(time + dur + 0.05);
    });
  }

  private scheduleBass(freq: number, time: number, dur: number, vel: number): void {
    if (!this.ctx || !this.musicGain) return;
    const ctx = this.ctx;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, time);
    filter.frequency.exponentialRampToValueAtTime(240, time + dur);
    filter.Q.setValueAtTime(1.4, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.58 * vel, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.04);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);

    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq * 2, time);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.18, time);

    sub.connect(filter);
    body.connect(bodyGain);
    bodyGain.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    sub.start(time);
    body.start(time);
    sub.stop(time + dur + 0.06);
    body.stop(time + dur + 0.06);
  }

  private scheduleKick(time: number): void {
    if (!this.ctx || !this.musicGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(138, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.085);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.86, time + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(env);
    env.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  private scheduleHat(time: number, amp: number, dur: number): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(7200, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(amp, time + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(hp);
    hp.connect(env);
    env.connect(this.musicGain);

    src.start(time);
    src.stop(time + dur + 0.02);
  }

  private scheduleClapRim(time: number): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const ctx = this.ctx;

    // Soft filtered noise clap
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, time);
    bp.Q.setValueAtTime(1.5, time);

    const clapEnv = ctx.createGain();
    clapEnv.gain.setValueAtTime(0.0001, time);
    clapEnv.gain.linearRampToValueAtTime(0.24, time + 0.004);
    clapEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.085);

    src.connect(bp);
    bp.connect(clapEnv);
    clapEnv.connect(this.musicGain);
    src.start(time);
    src.stop(time + 0.11);

    // Subtle warm woody rim
    const rim = ctx.createOscillator();
    rim.type = 'triangle';
    rim.frequency.setValueAtTime(295, time);
    rim.frequency.exponentialRampToValueAtTime(175, time + 0.028);
    const rimEnv = ctx.createGain();
    rimEnv.gain.setValueAtTime(0.0001, time);
    rimEnv.gain.linearRampToValueAtTime(0.16, time + 0.002);
    rimEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    rim.connect(rimEnv);
    rimEnv.connect(this.musicGain);
    rim.start(time);
    rim.stop(time + 0.055);
  }

  private scheduleSparklePluck(freq: number, time: number, amp: number): void {
    if (!this.ctx || !this.sidechainGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(amp, time + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.42);

    osc.connect(env);
    env.connect(this.sidechainGain);
    osc.start(time);
    osc.stop(time + 0.45);
  }

  // ---------------------------------------------------------------------------
  // 6 Tactile UI Micro-SFX
  // ---------------------------------------------------------------------------

  private canPlaySfx(): boolean {
    if (this.muted || this.tabHidden || !this.ctx || !this.sfxGain) return false;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return true;
  }

  /** 1. Soft glass click / airy whoosh when advancing slides */
  public playNavNext(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.055);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.22, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);

    // Subtle airy swoosh
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200, now);
      bp.frequency.exponentialRampToValueAtTime(4200, now + 0.07);
      bp.Q.setValueAtTime(1.8, now);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.0001, now);
      nEnv.gain.linearRampToValueAtTime(0.06, now + 0.015);
      nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      src.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.09);
    }
  }

  /** 2. Slightly lower-pitched soft glass tick when navigating backward */
  public playNavBack(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(700, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.06);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.2, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /** 3. Bright harmonic glass sparkle synced with Slide 2 & Slide 7 confetti */
  public playSparkleChime(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const perfNow = performance.now();
    if (perfNow - this.lastSparkleTime < 450) return;
    this.lastSparkleTime = perfNow;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [1046.5, 1318.5, 1567.98, 1975.53]; // C6 E6 G6 B6

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.045;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.14 - idx * 0.015, start + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);

      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.52);
    });
  }

  /** 4. Debounced rounded glass pip on Slide 3 donut / Slide 4 capsule hover or tap */
  public playHoverPop(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const perfNow = performance.now();
    if (perfNow - this.lastHoverTime < 95) return; // debounce rapid hovering
    this.lastHoverTime = perfNow;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.04);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.12, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /** 5. Clean micro-tap for Play/Pause, Gallery, Year switcher, Streak-mode toggle */
  public playToggleClick(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.032);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.18, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** 6. Crisp dual-tone camera-shutter & confirmation chime for Save PNG */
  public playExportShutter(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Dual micro shutter clicks
    if (this.noiseBuffer) {
      [0, 0.048].forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer!;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(idx === 0 ? 3400 : 2600, now + offset);
        bp.Q.setValueAtTime(2.0, now + offset);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now + offset);
        env.gain.linearRampToValueAtTime(0.24, now + offset + 0.002);
        env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.032);

        src.connect(bp);
        bp.connect(env);
        env.connect(this.sfxGain!);
        src.start(now + offset);
        src.stop(now + offset + 0.04);
      });
    }

    // Warm dual-tone confirmation chime
    [880, 1318.5].forEach((freq, idx) => {
      const start = now + 0.08 + idx * 0.065;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.18, start + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);

      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }
}

export const audioEngine = new VelvetAudioEngine();
