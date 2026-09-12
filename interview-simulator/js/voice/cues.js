// ============================================================
// Subtle UI sound cues, generated with WebAudio (no assets).
// ============================================================

export class Cues {
  constructor() { this.ctx = null; this.enabled = true; }

  _ac() {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch { return null; }
  }

  _tone(freq, dur, { delay = 0, gain = 0.06, type = 'sine' } = {}) {
    const ac = this._ac();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  recStart() { this._tone(660, 0.12); this._tone(990, 0.14, { delay: 0.1 }); }
  recStop() { this._tone(880, 0.12); this._tone(587, 0.16, { delay: 0.1 }); }
  tick() { this._tone(1046, 0.05, { gain: 0.035 }); }
  timeUp() { this._tone(392, 0.22, { gain: 0.07 }); this._tone(311, 0.3, { delay: 0.18, gain: 0.07 }); }
  done() { this._tone(523, 0.16); this._tone(659, 0.16, { delay: 0.14 }); this._tone(784, 0.24, { delay: 0.28 }); }
  click() { this._tone(740, 0.05, { gain: 0.03 }); }
}
