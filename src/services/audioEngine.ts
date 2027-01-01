// Pure Web Audio API synthesizer for royal oriental music & tactile game SFX.
// Zero external audio files required — works offline and inside Android WebView / PWA.

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicEnabled = false;
  private sfxEnabled = true;
  private stepIndex = 0;

  // Hijaz-inspired royal scale frequencies (D4 base)
  private melodyNotes = [
    293.66, 311.13, 369.99, 392.0, 440.0, 392.0, 369.99, 311.13,
    293.66, 369.99, 440.0, 466.16, 587.33, 466.16, 440.0, 392.0,
  ];
  private bassNotes = [146.83, 146.83, 185.0, 196.0, 220.0, 196.0, 146.83, 110.0];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.ensureContext();
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  public unlock() {
    this.ensureContext();
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  private startMusicLoop() {
    if (this.musicTimer !== null) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const freq = this.melodyNotes[this.stepIndex % this.melodyNotes.length];
      const bass = this.bassNotes[Math.floor(this.stepIndex / 2) % this.bassNotes.length];

      // Plucked oud/harp-like voice
      this.playTone(freq, 'triangle', 0.28, 0.045, now);
      this.playTone(freq * 2, 'sine', 0.14, 0.015, now);

      // Gentle bass pulse every 2 steps
      if (this.stepIndex % 2 === 0) {
        this.playTone(bass, 'sine', 0.52, 0.04, now);
      }
      this.stepIndex++;
    }, 340);
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    startTime?: number,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = startTime ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  public playClick() {
    if (!this.sfxEnabled) return;
    this.playTone(620, 'triangle', 0.06, 0.09, undefined, 480);
  }

  public playSpinStart() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(260, 'sawtooth', 0.16, 0.06, t, 540);
    this.playTone(440, 'triangle', 0.18, 0.08, t + 0.05, 680);
  }

  public playReelTick(pitchOffset = 0) {
    if (!this.sfxEnabled) return;
    this.playTone(500 + pitchOffset * 55, 'square', 0.032, 0.03);
  }

  public playReelStop(reelIdx: number, suspense = false) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const base = 180 + reelIdx * 65;
    this.playTone(base, 'triangle', 0.14, 0.14, t, base * 0.55);
    if (suspense) {
      this.playTone(523.25, 'sine', 0.35, 0.11, t + 0.05, 783.99);
    }
  }

  public playCoin() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(987.77, 'sine', 0.12, 0.11, t);
    this.playTone(1318.51, 'sine', 0.24, 0.11, t + 0.07);
  }

  public playGem() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [880, 1174.66, 1567.98].forEach((f, i) => {
      this.playTone(f, 'sine', 0.26, 0.09, t + i * 0.065);
    });
  }

  public playWin(big = false) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = big
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : [440, 554.37, 659.25];
    notes.forEach((f, idx) => {
      this.playTone(f, 'triangle', big ? 0.35 : 0.22, 0.12, t + idx * 0.08);
    });
  }

  public playAttackSmash() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(160, 'sawtooth', 0.28, 0.18, t, 42);
    this.playTone(95, 'square', 0.22, 0.14, t + 0.03, 32);
    this.playTone(580, 'triangle', 0.18, 0.08, t + 0.12, 220);
  }

  public playShieldBlock() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(420, 'sine', 0.28, 0.13, t, 880);
    this.playTone(840, 'triangle', 0.32, 0.08, t + 0.08, 660);
  }

  public playRaidOpen() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.26, 0.11, t + i * 0.06);
    });
  }

  public playGoldCardReveal() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const chord = [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66];
    chord.forEach((f, i) => {
      this.playTone(f, 'triangle', 0.72, 0.11, t + i * 0.085);
      this.playTone(f * 2, 'sine', 0.5, 0.04, t + i * 0.085 + 0.04);
    });
  }

  public playBuild() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(392, 'triangle', 0.14, 0.12, t, 440);
    this.playTone(587.33, 'triangle', 0.24, 0.12, t + 0.09, 659.25);
    this.playTone(783.99, 'sine', 0.32, 0.1, t + 0.18);
  }

  public playWheelTick() {
    if (!this.sfxEnabled) return;
    this.playTone(900, 'triangle', 0.03, 0.05, undefined, 500);
  }

  public playCodeRedeem() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 'sine', 0.28, 0.12, t + i * 0.075);
    });
  }

  public playError() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playTone(210, 'sawtooth', 0.16, 0.09, t, 145);
    this.playTone(170, 'sawtooth', 0.18, 0.09, t + 0.12, 110);
  }
}

export const audioEngine = new AudioEngine();
