// audio.js — tiny WebAudio synth: finds chime, mistakes thud, wins arpeggio.
// No audio files; the context only starts after the player's first input.

export class ReefAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureStarted() {
    if (!this.ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  tone(freq, start, length, type = "sine", volume = 0.16) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  }

  playFind(combo = 1) {
    const base = 660 + Math.min(combo, 6) * 60;
    this.tone(base, 0, 0.22, "sine", 0.18);
    this.tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
    this.tone(base * 2, 0.14, 0.34, "triangle", 0.1);
  }

  playMistake() {
    this.tone(150, 0, 0.22, "square", 0.07);
    this.tone(110, 0.05, 0.26, "square", 0.06);
  }

  playHint() {
    this.tone(1180, 0, 0.16, "triangle", 0.12);
    this.tone(1560, 0.1, 0.24, "triangle", 0.1);
  }

  playSceneWin() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, i * 0.12, 0.42, "triangle", 0.16));
  }

  playVictory() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      this.tone(f, i * 0.14, 0.5, "triangle", 0.17));
  }

  playTimeWarning() {
    this.tone(880, 0, 0.12, "sine", 0.1);
  }
}
