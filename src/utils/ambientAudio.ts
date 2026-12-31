/**
 * Pure Web Audio API ambient soundscape & micro-chimes.
 * - Strictly opt-in on user gesture (never autoplays).
 * - Warm music-box / soft pad chord progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7.
 * - Zero external MP3 dependencies.
 * - Graceful `AudioContext.resume()` for mobile iOS Safari.
 */

const CHORD_PROGRESSION_HZ: number[][] = [
  // Fmaj7 (F3, A3, C4, E4, A4)
  [174.61, 220.0, 261.63, 329.63, 440.0],
  // Em7 (E3, G3, B3, D4, G4)
  [164.81, 196.0, 246.94, 293.66, 392.0],
  // Dm7 (D3, F3, A3, C4, F4)
  [146.83, 174.61, 220.0, 261.63, 349.23],
  // Cmaj7 (C3, E3, G3, B3, E4)
  [130.81, 164.81, 196.0, 246.94, 329.63],
];

const MUSIC_BOX_NOTES_HZ: number[] = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  698.46, // F5
  783.99, // G5
  880.0, // A5
];

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private loopTimer: number | null = null;
  private chordIndex = 0;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 920;
      this.filterNode.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public async toggle(): Promise<boolean> {
    if (this.playing) {
      this.stop();
      return false;
    }
    await this.start();
    return this.playing;
  }

  public async start(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.filterNode) return;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      return;
    }

    this.playing = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.24, now + 1.4);

    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
    }

    this.scheduleChord();
    this.loopTimer = window.setInterval(() => {
      if (this.playing) {
        this.scheduleChord();
      }
    }, 5200);
  }

  public stop(): void {
    this.playing = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    }
  }

  private scheduleChord(): void {
    const ctx = this.ctx;
    const dest = this.filterNode;
    if (!ctx || !dest || !this.playing) return;

    const now = ctx.currentTime;
    const chord = CHORD_PROGRESSION_HZ[this.chordIndex % CHORD_PROGRESSION_HZ.length];
    this.chordIndex += 1;

    // Warm soft pad voices
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      // Slight gentle detune for warm analog sheen
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);

      const peak = idx === 0 ? 0.08 : 0.036;
      const attack = 1.1 + idx * 0.14;
      const release = 5.4;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + release);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + release + 0.25);
    });

    // Delicate music-box sparkle notes over each bar
    const noteA = MUSIC_BOX_NOTES_HZ[(this.chordIndex * 2) % MUSIC_BOX_NOTES_HZ.length];
    const noteB = MUSIC_BOX_NOTES_HZ[(this.chordIndex * 3 + 1) % MUSIC_BOX_NOTES_HZ.length];
    this.scheduleBell(noteA, now + 0.9, 0.032, 2.2);
    this.scheduleBell(noteB, now + 2.7, 0.025, 2.6);
  }

  private scheduleBell(freq: number, startTime: number, peak: number, decay: number): void {
    const ctx = this.ctx;
    const dest = this.masterGain;
    if (!ctx || !dest) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peak, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + decay + 0.1);
  }

  /** Soft micro-chime when the burgundy wax seal breaks open (respects mute state). */
  public playSealChime(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99];
    notes.forEach((hz, i) => {
      this.scheduleBell(hz, now + i * 0.11, 0.045, 1.8);
    });
  }

  /** Warm ascending sparkle when a sky lantern is released (respects mute state). */
  public playLanternChime(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((hz, i) => {
      this.scheduleBell(hz, now + i * 0.09, 0.036, 1.9);
    });
  }

  /** Subtle festive chime on firework trigger (respects mute state). */
  public playCelebrationChime(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((hz, i) => {
      this.scheduleBell(hz, now + i * 0.08, 0.04, 2.1);
    });
  }
}

export const ambientAudio = new AmbientAudioEngine();
