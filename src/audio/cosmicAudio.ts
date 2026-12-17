class CosmicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOscA: OscillatorNode | null = null;
  private droneOscB: OscillatorNode | null = null;
  private droneOscSub: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public startAmbient(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;
    if (this.isPlaying) return true;

    const now = ctx.currentTime;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(280, now);
    this.filter.Q.setValueAtTime(1.4, now);
    this.filter.connect(this.masterGain);

    // Warm D2 / A2 cosmic fifth + sub-octave pad
    this.droneOscSub = ctx.createOscillator();
    this.droneOscSub.type = 'sine';
    this.droneOscSub.frequency.setValueAtTime(55, now); // A1

    this.droneOscA = ctx.createOscillator();
    this.droneOscA.type = 'triangle';
    this.droneOscA.frequency.setValueAtTime(110, now); // A2

    this.droneOscB = ctx.createOscillator();
    this.droneOscB.type = 'sine';
    this.droneOscB.frequency.setValueAtTime(164.81, now); // E3

    const oscAGain = ctx.createGain();
    oscAGain.gain.value = 0.28;
    const oscBGain = ctx.createGain();
    oscBGain.gain.value = 0.16;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.35;

    this.droneOscSub.connect(subGain).connect(this.filter);
    this.droneOscA.connect(oscAGain).connect(this.filter);
    this.droneOscB.connect(oscBGain).connect(this.filter);

    // Slow cosmic filter breath LFO
    this.lfo = ctx.createOscillator();
    this.lfo.type = 'sine';
    this.lfo.frequency.setValueAtTime(0.09, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(130, now);
    this.lfo.connect(lfoGain).connect(this.filter.frequency);

    this.droneOscSub.start(now);
    this.droneOscA.start(now);
    this.droneOscB.start(now);
    this.lfo.start(now);

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(0.16, now + 1.4);

    this.isPlaying = true;
    return true;
  }

  public stopAmbient(): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    const oscA = this.droneOscA;
    const oscB = this.droneOscB;
    const oscSub = this.droneOscSub;
    const lfo = this.lfo;

    window.setTimeout(() => {
      try {
        oscA?.stop();
        oscB?.stop();
        oscSub?.stop();
        lfo?.stop();
        oscA?.disconnect();
        oscB?.disconnect();
        oscSub?.disconnect();
        lfo?.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }, 550);

    this.droneOscA = null;
    this.droneOscB = null;
    this.droneOscSub = null;
    this.lfo = null;
    this.isPlaying = false;
  }

  public toggleAmbient(): boolean {
    if (this.isPlaying) {
      this.stopAmbient();
      return false;
    }
    return this.startAmbient();
  }

  public playGravitationalChime(pitchIndex = 0): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const scale = [440, 493.88, 554.37, 659.25, 739.99]; // A major pentatonic
    const freq = scale[Math.abs(pitchIndex) % scale.length];
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.01, now + 0.45);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  public dispose(): void {
    this.stopAmbient();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const cosmicAudio = new CosmicAudioEngine();
