/**
 * Pure Web Audio API ambient soundscape & tactile micro-chimes.
 * - Strictly opt-in on user gesture (never autoplays).
 * - Warm Rhodes / music-box chord progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7.
 * - Subtle low-feedback warm delay echo for dreamy studio ambience.
 * - Zero external MP3 dependencies; graceful `AudioContext.resume()` for iOS Safari.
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
  private echoSend: GainNode | null = null;
  private loopTimer: number | null = null;
  private showTimers: number[] = [];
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
      this.filterNode.frequency.value = 960;
      this.filterNode.Q.value = 0.65;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Dreamy low-feedback warm delay echo (music-box & soft Rhodes bloom)
      this.echoSend = this.ctx.createGain();
      this.echoSend.gain.value = 0.28;

      const delayNode = this.ctx.createDelay(1.0);
      delayNode.delayTime.value = 0.36;

      const feedbackGain = this.ctx.createGain();
      feedbackGain.gain.value = 0.26;

      const echoFilter = this.ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 1450;

      // Dry path
      this.filterNode.connect(this.masterGain);

      // Wet echo loop
      this.echoSend.connect(delayNode);
      delayNode.connect(echoFilter);
      echoFilter.connect(this.masterGain);
      echoFilter.connect(feedbackGain);
      feedbackGain.connect(delayNode);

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
    this.clearShowTimers();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    }
  }

  private clearShowTimers(): void {
    for (const id of this.showTimers) {
      window.clearTimeout(id);
    }
    this.showTimers = [];
  }

  private scheduleChord(): void {
    const ctx = this.ctx;
    const dest = this.filterNode;
    if (!ctx || !dest || !this.playing) return;

    const now = ctx.currentTime;
    const chord = CHORD_PROGRESSION_HZ[this.chordIndex % CHORD_PROGRESSION_HZ.length];
    this.chordIndex += 1;

    // Warm Rhodes-like soft pad voices
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);

      const peak = idx === 0 ? 0.075 : 0.032;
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

    // Delicate music-box notes sent softly through the warm echo
    const noteA = MUSIC_BOX_NOTES_HZ[(this.chordIndex * 2) % MUSIC_BOX_NOTES_HZ.length];
    const noteB = MUSIC_BOX_NOTES_HZ[(this.chordIndex * 3 + 1) % MUSIC_BOX_NOTES_HZ.length];
    this.scheduleBell(noteA, now + 0.85, 0.03, 2.2, true);
    this.scheduleBell(noteB, now + 2.65, 0.024, 2.5, true);
  }

  private scheduleBell(
    freq: number,
    startTime: number,
    peak: number,
    decay: number,
    withEcho = false
  ): void {
    const ctx = this.ctx;
    const dest = this.masterGain;
    if (!ctx || !dest) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peak, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

    osc.connect(gain);
    gain.connect(dest);
    if (withEcho && this.echoSend) {
      gain.connect(this.echoSend);
    }
    osc.start(startTime);
    osc.stop(startTime + decay + 0.12);
  }

  /** Soft micro-chime when the rose wax seal breaks open (respects mute state). */
  public playSealChime(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99];
    notes.forEach((hz, i) => {
      this.scheduleBell(hz, now + i * 0.11, 0.042, 1.8, true);
    });
  }

  /** Playful bright chime when feeding `sâu cát` a strawberry (respects mute state). */
  public playFeedChime(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 783.99, 987.77];
    notes.forEach((hz, i) => {
      this.scheduleBell(hz, now + i * 0.065, 0.036, 1.2, true);
    });
  }

  /** Delicate twinkling chime when tapping a 3D figure charm (respects mute state). */
  public playFigureSparkle(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 880.0, 1174.66];
    notes.forEach((hz, i) => {
      this.scheduleBell(hz, now + i * 0.06, 0.03, 1.35, true);
    });
  }

  /** Warm ascending sparkle when a sky lantern is released (respects mute state). */
  public playLanternChime(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((hz, i) => {
      this.scheduleBell(hz, now + i * 0.09, 0.034, 1.9, true);
    });
  }

  /** Subtle festive chime on fireworks button (respects mute state). */
  public playCelebrationChime(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((hz, i) => {
      this.scheduleBell(hz, now + i * 0.08, 0.038, 2.0, true);
    });
  }

  /** Soft gentle sky-tap firework sparkle pop (respects mute state). */
  public playFireworkPop(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain);
    if (this.echoSend) gain.connect(this.echoSend);
    osc.start(now);
    osc.stop(now + 0.22);

    this.scheduleBell(1046.5, now + 0.05, 0.022, 1.1, true);
  }

  /**
   * Choreographed soft muffled pops & high shimmer sparkles across the ~9s Grand Show.
   * Tracks all timer IDs so `stop()` clears pending cues cleanly.
   */
  public playGrandFireworkShow(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    this.clearShowTimers();

    const cueOffsetsMs = [
      180, 520,
      1650, 2120,
      3450, 3920,
      5350, 5880, 6420,
      7250, 7600, 7920, 8250, 8600,
    ];

    cueOffsetsMs.forEach((delayMs, idx) => {
      const id = window.setTimeout(() => {
        if (!this.playing || !this.ctx || !this.masterGain) return;
        const now = this.ctx.currentTime;

        // Soft muffled warm low thump
        const thump = this.ctx.createOscillator();
        const thumpGain = this.ctx.createGain();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(145 + (idx % 3) * 18, now);
        thump.frequency.exponentialRampToValueAtTime(52, now + 0.24);
        thumpGain.gain.setValueAtTime(0.0001, now);
        thumpGain.gain.exponentialRampToValueAtTime(0.048, now + 0.016);
        thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        thump.connect(thumpGain);
        thumpGain.connect(this.masterGain);
        thump.start(now);
        thump.stop(now + 0.3);

        // Shimmering high sparkle chime
        const shimmerFreq = MUSIC_BOX_NOTES_HZ[(idx * 2 + 1) % MUSIC_BOX_NOTES_HZ.length] * (idx % 4 === 0 ? 1.5 : 1);
        this.scheduleBell(shimmerFreq, now + 0.04, 0.022, 1.35, true);
      }, delayMs);
      this.showTimers.push(id);
    });
  }
}

export const ambientAudio = new AmbientAudioEngine();
