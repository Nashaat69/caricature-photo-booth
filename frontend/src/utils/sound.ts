/**
 * Lightweight Web Audio API sound synthesizer (zero external audio files).
 * Respects mute state and handles browsers where AudioContext is unavailable or suspended.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private activeScratchStop: (() => void) | null = null;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopPencilScratch();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Crisp two-stage mechanical camera shutter click.
   */
  public playShutterClick(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const triggerClickTransient = (offset: number, centerHz: number, gainPeak: number) => {
      const duration = 0.045;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const env = Math.exp(-i / (sampleCount * 0.18));
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(centerHz, now + offset);
      filter.Q.setValueAtTime(1.6, now + offset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now + offset);
    };

    // First curtain + second curtain snap
    triggerClickTransient(0, 2600, 0.24);
    triggerClickTransient(0.032, 1750, 0.16);
  }

  /**
   * Soft looping pencil-on-paper scratching texture during REVEALING.
   * Returns a stop function.
   */
  public startPencilScratch(): () => void {
    this.stopPencilScratch();

    const ctx = this.getContext();
    if (!ctx) {
      return () => {};
    }

    const durationSec = 2.0;
    const sampleCount = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Subtle pink-ish noise with fine paper grain amplitude ripples
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      const grain = 0.75 + 0.25 * Math.sin((i / ctx.sampleRate) * Math.PI * 14);
      data[i] = (b0 + b1 + b2 + white * 0.12) * 0.35 * grain;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1950, ctx.currentTime);
    bandpass.Q.setValueAtTime(1.1, ctx.currentTime);

    // Gentle LFO modulating stroke rhythm (~3.6 strokes/sec)
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(3.6, ctx.currentTime);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.018, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.18);

    lfo.connect(lfoGain);
    lfoGain.connect(masterGain.gain);

    source.connect(bandpass);
    bandpass.connect(masterGain);
    masterGain.connect(ctx.destination);

    source.start();
    lfo.start();

    let stopped = false;
    const stop = () => {
      if (stopped) return;
      stopped = true;
      try {
        const t = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), t);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        source.stop(t + 0.14);
        lfo.stop(t + 0.14);
      } catch {
        // Ignore already-stopped nodes
      }
      if (this.activeScratchStop === stop) {
        this.activeScratchStop = null;
      }
    };

    this.activeScratchStop = stop;
    return stop;
  }

  public stopPencilScratch(): void {
    if (this.activeScratchStop) {
      this.activeScratchStop();
      this.activeScratchStop = null;
    }
  }
}

export const soundEngine = new SoundEngine();
