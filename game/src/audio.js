// Synthesised sound effects, made with plain WebAudio — no audio files, no network.
// Every call is safe before the first user gesture: the context is created lazily
// and every play is guarded, so a silent browser never breaks the game.

/** One sound player; `muted` silences it without touching the game. */
export function createAudio() {
  const audio = {
    context: null,
    muted: false,
    /** Create the AudioContext on the first user gesture. */
    unlock() {
      if (this.context !== null) return;
      try {
        const Ctor = window.AudioContext ?? window.webkitAudioContext;
        if (Ctor) this.context = new Ctor();
      } catch {
        this.context = null;
      }
    },
    /** Play one short oscillator note: frequency, seconds, shape, volume. */
    tone(frequency, seconds, type = 'sine', volume = 0.08) {
      if (this.context === null || this.muted) return;
      try {
        if (this.context.state === 'suspended') void this.context.resume();
        const now = this.context.currentTime;
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
        oscillator.connect(gain).connect(this.context.destination);
        oscillator.start(now);
        oscillator.stop(now + seconds);
      } catch {
        // Sound is decoration: never let it break the game.
      }
    },
    /** A tile is picked up. */
    select() {
      this.tone(520, 0.08, 'sine', 0.05);
    },
    /** Two tiles fuse into a word: a rising two-note chime. */
    fuse() {
      this.tone(523.25, 0.14, 'triangle', 0.09);
      setTimeout(() => this.tone(783.99, 0.22, 'triangle', 0.09), 90);
    },
    /** Two tiles do not make a word: a low buzz. */
    miss() {
      this.tone(160, 0.18, 'sawtooth', 0.05);
    },
    /** A hint is spent. */
    hint() {
      this.tone(880, 0.1, 'sine', 0.06);
    },
    /** The tray is shuffled. */
    shuffle() {
      this.tone(392, 0.07, 'triangle', 0.05);
      setTimeout(() => this.tone(523.25, 0.07, 'triangle', 0.05), 70);
    },
    /** The round starts: a bright three-note lift. */
    start() {
      this.tone(392, 0.1, 'triangle', 0.07);
      setTimeout(() => this.tone(523.25, 0.1, 'triangle', 0.07), 80);
      setTimeout(() => this.tone(659.25, 0.16, 'triangle', 0.07), 160);
    },
    /** The round ends: a short fanfare. */
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) => {
        setTimeout(() => this.tone(frequency, 0.22, 'triangle', 0.08), i * 110);
      });
    },
  };
  return audio;
}
