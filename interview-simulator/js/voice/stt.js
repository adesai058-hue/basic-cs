// ============================================================
// Speech recognition wrapper (Web Speech API).
// Accumulates final transcripts, streams interim text, and
// auto-restarts when Chrome cuts the session mid-answer.
// Falls back gracefully when unsupported (typed answers).
// ============================================================

export class STT {
  constructor() {
    this.SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    this.supported = !!this.SR;
    this.rec = null;
    this.finalText = '';
    this.interim = '';
    this.wantActive = false;
    this.paused = false;
    this.onUpdate = null;   // (finalText, interim) => void
    this.onError = null;    // (err) => void
  }

  get text() { return (this.finalText + ' ' + this.interim).trim(); }

  start() {
    if (!this.supported) { if (this.onError) this.onError('unsupported'); return; }
    this._reset();
    this.wantActive = true;
    this.paused = false;
    this._spawn();
  }

  _reset() {
    this.finalText = '';
    this.interim = '';
  }

  _spawn() {
    try { this.rec && this.rec.abort(); } catch { /* noop */ }
    const rec = new this.SR();
    rec.lang = (navigator.language || 'en-US').startsWith('en') ? (navigator.language || 'en-US') : 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) this.finalText += (this.finalText ? ' ' : '') + r[0].transcript.trim();
        else interim += r[0].transcript;
      }
      this.interim = interim;
      if (this.onUpdate) this.onUpdate(this.finalText, this.interim);
    };

    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        this.wantActive = false;
        if (this.onError) this.onError(e.error);
      }
      // 'no-speech' / 'aborted' are normal — the onend handler restarts.
    };

    rec.onend = () => {
      if (this.wantActive && !this.paused) {
        // Chrome ends sessions periodically; restart seamlessly.
        setTimeout(() => { if (this.wantActive && !this.paused) this._spawn(); }, 150);
      }
    };

    this.rec = rec;
    try { rec.start(); } catch { /* start can throw if already started */ }
  }

  /** Temporarily stop while the interviewer speaks (so TTS isn't transcribed). */
  pause() {
    this.paused = true;
    try { this.rec && this.rec.stop(); } catch { /* noop */ }
  }

  resume() {
    if (!this.wantActive) return;
    this.paused = false;
    this._spawn();
  }

  /** Fully stop and return the final transcript. */
  stop() {
    this.wantActive = false;
    this.paused = false;
    try { this.rec && this.rec.stop(); } catch { /* noop */ }
    return this.text;
  }
}
