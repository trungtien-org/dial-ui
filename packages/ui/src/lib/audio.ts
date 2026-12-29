/**
 * Procedural Web Audio Tactile Hardware Synthesizer
 * Zero external audio files. 100% SSR-safe. Lazy AudioContext unlock.
 * Synthesizes rotary detents, mechanical toggles, safety guard flips,
 * 3.5mm patch jack insertions, button clicks, and analog synth voices.
 */

export type TactileSoundKind =
  | "detent"
  | "toggle-on"
  | "toggle-off"
  | "guard-open"
  | "guard-close"
  | "patch-in"
  | "patch-out"
  | "click"
  | "tick";

class DialAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.max(1, Math.floor(ctx.sampleRate * 0.08));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Rotary encoder detent click: filtered noise transient + low body resonance.
   * @param normalizedValue 0..1 shifts snap frequency subtly for tactile feedback
   */
  playDetent(normalizedValue = 0.5, volume = 0.24): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const duration = 0.015;

    const master = ctx.createGain();
    master.gain.setValueAtTime(volume, t);
    master.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    master.connect(ctx.destination);

    // High-frequency mechanical snap
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1050 + normalizedValue * 750, t);
    filter.Q.setValueAtTime(3.2, t);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.95, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, t + duration * 0.65);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(master);

    // Low-frequency chassis thunk
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const bodyFreq = 165 + normalizedValue * 55;
    osc.frequency.setValueAtTime(bodyFreq * 1.45, t);
    osc.frequency.exponentialRampToValueAtTime(bodyFreq * 0.55, t + duration);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.65, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(oscGain);
    oscGain.connect(master);

    noise.start(t);
    noise.stop(t + duration);
    osc.start(t);
    osc.stop(t + duration);
  }

  /** Heavy metallic toggle switch clack */
  playToggle(on: boolean, volume = 0.28): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const duration = 0.032;

    const master = ctx.createGain();
    master.gain.setValueAtTime(volume, t);
    master.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    master.connect(ctx.destination);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(on ? 2100 : 1450, t);
    bp.Q.setValueAtTime(2.6, t);
    noise.connect(bp);
    bp.connect(master);

    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(on ? 320 : 210, t);
    osc.frequency.exponentialRampToValueAtTime(on ? 110 : 75, t + duration);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.75, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(og);
    og.connect(master);

    noise.start(t);
    noise.stop(t + duration);
    osc.start(t);
    osc.stop(t + duration);
  }

  /** Spring-loaded avionics safety guard flip */
  playGuardFlip(open: boolean, volume = 0.25): void {
    this.playDetent(open ? 0.85 : 0.2, volume * 0.8);
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        this.playToggle(open, volume * 0.7);
      }, 36);
    }
  }

  /** 3.5mm Eurorack jack insertion / removal */
  playPatchPlug(connected: boolean, volume = 0.25): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const triggerClick = (offset: number, freq: number, gain: number) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t + offset);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.38, t + offset + 0.02);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, t + offset);
      g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.022);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t + offset);
      osc.stop(t + offset + 0.024);
    };

    if (connected) {
      triggerClick(0, 780, volume * 0.65);
      triggerClick(0.038, 1280, volume * 0.9);
    } else {
      triggerClick(0, 960, volume * 0.7);
      triggerClick(0.024, 420, volume * 0.55);
    }
  }

  /** Crisp mechanical push-button switch */
  playButtonClick(volume = 0.18): void {
    this.playDetent(0.62, volume);
  }

  /** Analog synth tone for StepSequencer, Hero Synth, FieldRecorder & Modular Patch Lab */
  playSynthTone(options: {
    frequency?: number;
    waveform?: OscillatorType;
    cutoff?: number;
    resonance?: number;
    duration?: number;
    volume?: number;
    /** Subtle detuned second oscillator in cents for lush analog unison warmth */
    detuneCents?: number;
    /** Optional sub-octave harmonic blend (0..0.6) */
    subMix?: number;
  } = {}): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const {
      frequency = 220,
      waveform = "sawtooth",
      cutoff = 1800,
      resonance = 4,
      duration = 0.18,
      volume = 0.14,
      detuneCents = 5,
      subMix = 0.18,
    } = options;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = waveform;
    osc.frequency.setValueAtTime(frequency, t);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.max(80, Math.min(14000, cutoff)), t);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(80, cutoff * 0.35),
      t + duration,
    );
    filter.Q.setValueAtTime(Math.max(0.5, Math.min(20, resonance)), t);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.001, t);
    amp.gain.linearRampToValueAtTime(volume, t + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(filter);

    // Optional warm detuned unison layer
    let detuneOsc: OscillatorNode | null = null;
    if (detuneCents > 0) {
      detuneOsc = ctx.createOscillator();
      detuneOsc.type = waveform;
      detuneOsc.frequency.setValueAtTime(frequency, t);
      detuneOsc.detune.setValueAtTime(detuneCents, t);
      const detuneGain = ctx.createGain();
      detuneGain.gain.setValueAtTime(0.38, t);
      detuneOsc.connect(detuneGain);
      detuneGain.connect(filter);
    }

    // Optional warm sub-octave body
    let subOsc: OscillatorNode | null = null;
    if (subMix > 0) {
      subOsc = ctx.createOscillator();
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(Math.max(40, frequency * 0.5), t);
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(Math.min(0.6, subMix), t);
      subOsc.connect(subGain);
      subGain.connect(filter);
    }

    filter.connect(amp);
    amp.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + duration + 0.02);
    if (detuneOsc) {
      detuneOsc.start(t);
      detuneOsc.stop(t + duration + 0.02);
    }
    if (subOsc) {
      subOsc.start(t);
      subOsc.stop(t + duration + 0.02);
    }
  }

  /** Play a warm polyphonic triad chord (e.g. Hero Synth CHORD mode) */
  playChordTone(options: {
    frequencies: number[];
    waveform?: OscillatorType;
    cutoff?: number;
    resonance?: number;
    duration?: number;
    volume?: number;
  }): void {
    const { frequencies, volume = 0.14, ...rest } = options;
    const perVoice = volume / Math.max(1, Math.sqrt(frequencies.length));
    for (const freq of frequencies) {
      this.playSynthTone({
        ...rest,
        frequency: freq,
        volume: perVoice,
        detuneCents: 3,
        subMix: 0.08,
      });
    }
  }

  play(kind: TactileSoundKind, normalizedValue = 0.5): void {
    switch (kind) {
      case "detent":
      case "tick":
        this.playDetent(normalizedValue);
        break;
      case "toggle-on":
        this.playToggle(true);
        break;
      case "toggle-off":
        this.playToggle(false);
        break;
      case "guard-open":
        this.playGuardFlip(true);
        break;
      case "guard-close":
        this.playGuardFlip(false);
        break;
      case "patch-in":
        this.playPatchPlug(true);
        break;
      case "patch-out":
        this.playPatchPlug(false);
        break;
      case "click":
      default:
        this.playButtonClick();
        break;
    }
  }
}

export const dialAudio = new DialAudioEngine();
