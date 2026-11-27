// Tom's Great Escape — every sound is synthesised with WebAudio at run time.
// No audio files, no network: the game ships zero assets.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  // Browsers only let audio start after a user gesture; call this on any key/click.
  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  jump() { this.tone(280, 0.16, 'square', 0.10, 0, 620); }
  pickup() { this.tone(880, 0.09, 'sine', 0.12); this.tone(1318, 0.12, 'sine', 0.10, 0.07); }
  stumble() { this.tone(160, 0.25, 'sawtooth', 0.14, 0, 60); }
  click() { this.tone(660, 0.05, 'square', 0.06); }

  // Tom's gobble: a quick descending warble.
  gobble() {
    const notes = [520, 640, 480, 600, 420, 540];
    notes.forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.12, i * 0.08));
  }

  // Two-tone warning while the farmer is right behind Tom.
  alarm() { this.tone(740, 0.12, 'square', 0.07); this.tone(554, 0.14, 'square', 0.07, 0.13); }

  // Little victory fanfare when Tom escapes.
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, i * 0.13));
    this.tone(1319, 0.4, 'triangle', 0.10, 0.55);
  }
}
