// ============================================================
// Text-to-speech wrapper for the AI interviewer.
// Handles voice selection, per-difficulty rate/pitch, and
// natural-sounding delivery (slight jitter so it never feels
// exactly robotic twice).
// ============================================================

export class TTS {
  constructor() {
    this.supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.voices = [];
    this.preferred = null;      // voice URI chosen by user or auto-picked
    this.muted = false;
    if (this.supported) {
      this._loadVoices();
      window.speechSynthesis.onvoiceschanged = () => this._loadVoices();
    }
  }

  _loadVoices() {
    try {
      this.voices = window.speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
    } catch { this.voices = []; }
  }

  listVoices() { return this.voices; }

  setPreferred(uri) { this.preferred = uri; }
  setMuted(m) { this.muted = m; if (m) this.cancel(); }

  /** Pick the best available interviewer voice. */
  _pick() {
    if (!this.voices.length) this._loadVoices();
    if (this.preferred) {
      const v = this.voices.find((x) => x.voiceURI === this.preferred || x.name === this.preferred);
      if (v) return v;
    }
    const prefs = [
      /google uk english male/i, /google us english/i, /daniel/i, /google uk english female/i,
      /aria/i, /guy/i, /jenny/i, /samantha/i, /alex/i, /english/i,
    ];
    for (const re of prefs) {
      const v = this.voices.find((x) => re.test(x.name));
      if (v) return v;
    }
    return this.voices[0] || null;
  }

  cancel() {
    if (!this.supported) return;
    try { window.speechSynthesis.cancel(); } catch { /* noop */ }
  }

  /** Speak text; resolves when speech finishes (or immediately if muted/unsupported). */
  speak(text, { rate = 1, pitch = 1 } = {}) {
    if (!this.supported || this.muted || !text) return Promise.resolve();
    return new Promise((resolve) => {
      try { window.speechSynthesis.cancel(); } catch { /* noop */ }
      const jitter = 1 + (Math.random() - 0.5) * 0.03;
      const chunks = this._chunk(text);
      const speakChunk = (i) => {
        if (i >= chunks.length || this.muted) return resolve();
        const u = new SpeechSynthesisUtterance(chunks[i]);
        const v = this._pick();
        if (v) { u.voice = v; u.lang = v.lang; }
        u.rate = Math.max(0.5, Math.min(2, rate * jitter));
        u.pitch = Math.max(0, Math.min(2, pitch));
        u.volume = 1;
        let done = false;
        const finish = () => { if (!done) { done = true; speakChunk(i + 1); } };
        u.onend = finish;
        u.onerror = finish;
        // Safety net: some browsers silently fail to fire onend.
        const est = Math.max(2500, (chunks[i].split(/\s+/).length / (150 * u.rate)) * 60000 + 1500);
        setTimeout(finish, est);
        try { window.speechSynthesis.speak(u); } catch { finish(); }
      };
      speakChunk(0);
    });
  }

  /** Break long text at sentence boundaries (more natural pauses, avoids Chrome cut-offs). */
  _chunk(text) {
    if (text.length <= 180) return [text];
    const parts = text.match(/[^.!?]+[.!?—]+(?:\s|$)|[^.!?]+$/g) || [text];
    const out = [];
    let cur = '';
    for (const p of parts) {
      if ((cur + p).length > 200 && cur) { out.push(cur.trim()); cur = p; }
      else cur += p;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
}
