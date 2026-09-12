// ============================================================
// App controller — screens, flow, timers, UI wiring.
// ============================================================

import { JOBS, CATEGORIES, getJob } from './data/jobs.js';
import { DIFFICULTIES, DIFFICULTY_ORDER, FOLLOWUP_TEMPLATES, HINTS } from './data/shared.js';
import { InterviewEngine } from './engine/engine.js';
import { TTS } from './voice/tts.js';
import { STT } from './voice/stt.js';
import { Cues } from './voice/cues.js';
import { History } from './history.js';

const $ = (id) => document.getElementById(id);
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const wordCount = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);

// ---------- singletons ----------
const tts = new TTS();
const stt = new STT();
const cues = new Cues();

// ---------- state ----------
const state = {
  jobId: JOBS[0].id,
  difficulty: 'medium',
  length: 'standard',
  screen: 'home',
  engine: null,
  current: null,
  phase: 'idle', // speaking | listening | processing | wrap
  cutSpeech: false,
  listenStart: 0,
  answerStart: 0,
  lastSpeech: 0,
  hintShown: false,
  clarifyState: 0,
  typedMode: false,
  micOk: false,
  intervals: [],
  sessionIv: null,
  sessionStart: 0,
  historyView: null,
  readOnly: false,
  settings: { voice: '', muted: false, cues: true },
};

// ---------- timer ----------
const timer = {
  total: 0,
  remaining: 0,
  iv: null,
  start(seconds, onEnd) {
    this.stop();
    this.total = seconds;
    this.remaining = seconds;
    let lastSec = Math.ceil(seconds) + 1;
    this._render(true);
    this.iv = setInterval(() => {
      this.remaining = Math.max(0, this.remaining - 0.1);
      const sec = Math.ceil(this.remaining);
      if (sec !== lastSec) {
        lastSec = sec;
        if (sec <= 5 && sec > 0) cues.tick();
      }
      this._render();
      if (this.remaining <= 0) { this.stop(); onEnd && onEnd(); }
    }, 100);
  },
  stop() { if (this.iv) { clearInterval(this.iv); this.iv = null; } },
  reset() { this.stop(); this.total = 0; this.remaining = 0; this._render(true); },
  _render(full) {
    const num = $('timer-num');
    const arc = $('timer-arc');
    if (!num || !arc) return;
    const total = this.total || 1;
    const frac = Math.max(0, Math.min(1, this.remaining / total));
    const sec = Math.ceil(this.remaining);
    num.textContent = fmtTime(sec);
    const C = 2 * Math.PI * 30;
    arc.style.strokeDashoffset = String(C * (1 - frac));
    arc.classList.remove('ok', 'warn', 'danger');
    arc.classList.add(frac > 0.5 ? 'ok' : frac > 0.2 ? 'warn' : 'danger');
    num.classList.toggle('danger', frac <= 0.2 && this.remaining > 0);
  },
};

// ============================================================
// Screen management
// ============================================================
function goto(screen) {
  state.screen = screen;
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  $(`screen-${screen}`).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function toast(msg, ms = 3200) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), ms);
}

// ============================================================
// HOME
// ============================================================
function renderHome() {
  // Job grid by category
  const grid = $('job-grid');
  grid.innerHTML = '';
  for (const cat of CATEGORIES) {
    const h = document.createElement('div');
    h.className = 'cat-label';
    h.textContent = cat;
    grid.appendChild(h);
    const wrap = document.createElement('div');
    wrap.className = 'cat-grid';
    for (const job of JOBS.filter((j) => j.category === cat)) {
      const card = document.createElement('button');
      card.className = 'job-card' + (job.id === state.jobId ? ' selected' : '');
      card.dataset.id = job.id;
      const skills = job.skills.slice(0, 3).map((s) => s.name).join(' · ');
      card.innerHTML = `
        <div class="job-emoji">${job.emoji}</div>
        <div class="job-name">${job.title}</div>
        <div class="job-blurb">${job.blurb}</div>
        <div class="job-skills">${skills}</div>`;
      card.onclick = () => { state.jobId = job.id; cues.click(); renderHome(); renderSummary(); };
      wrap.appendChild(card);
    }
    grid.appendChild(wrap);
  }

  // Difficulty cards
  const dg = $('diff-grid');
  dg.innerHTML = '';
  for (const id of DIFFICULTY_ORDER) {
    const d = DIFFICULTIES[id];
    const card = document.createElement('button');
    card.className = 'diff-card' + (id === state.difficulty ? ' selected' : '');
    card.dataset.id = id;
    card.innerHTML = `
      <div class="diff-top">
        <span class="diff-label">${d.label}</span>
        <span class="diff-mode">${d.mode}</span>
      </div>
      <div class="diff-pips">${'●'.repeat(d.rank)}${'○'.repeat(4 - d.rank)}</div>
      <div class="diff-tagline">${d.tagline}</div>
      <div class="diff-time">⏱ ${d.timeNote} · 🎙 ${d.persona.name}</div>`;
    card.onclick = () => { state.difficulty = id; cues.click(); renderHome(); renderSummary(); };
    dg.appendChild(card);
  }
  renderSummary();
}

function renderSummary() {
  const job = getJob(state.jobId);
  const d = DIFFICULTIES[state.difficulty];
  $('start-summary').innerHTML =
    `<span class="chip">${job.emoji} ${job.title}</span><span class="chip chip-${d.id}">${d.label} · ${d.mode}</span>`;
  $('btn-start').setAttribute('aria-label', `Start ${job.title} interview at ${d.label} difficulty`);
}

// ============================================================
// PREFLIGHT
// ============================================================
function renderPreflight() {
  const job = getJob(state.jobId);
  const d = DIFFICULTIES[state.difficulty];
  const mult = state.length === 'short' ? 0.5 : state.length === 'full' ? 1.5 : 1;
  const nQ = 2 + Math.round(d.rounds.behavioral * mult) + Math.round(d.rounds.technical * mult) + Math.round(d.rounds.situational * mult);

  $('pf-job').textContent = `${job.emoji} ${job.title}`;
  $('pf-diff').textContent = `${d.label} — ${d.mode}`;
  $('pf-persona-name').textContent = d.persona.name;
  $('pf-persona-title').textContent = d.persona.title;
  $('pf-persona-style').textContent = d.persona.style;
  $('pf-time').textContent = d.timeNote;
  $('pf-rounds').textContent = `~${nQ} questions (+ follow-ups)`;
  $('pf-intro-quote').textContent = `“${d.intro}”`;

  document.querySelectorAll('.seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.len === state.length);
  });

  // voice picker
  const sel = $('voice-select');
  sel.innerHTML = '<option value="">Auto — best available</option>';
  for (const v of tts.listVoices()) {
    const o = document.createElement('option');
    o.value = v.voiceURI;
    o.textContent = v.name;
    if (state.settings.voice && v.voiceURI === state.settings.voice) o.selected = true;
    sel.appendChild(o);
  }
  $('toggle-voice').checked = !state.settings.muted;
  $('toggle-cues').checked = state.settings.cues;

  const warn = $('pf-warn');
  if (!stt.supported) {
    warn.hidden = false;
    warn.innerHTML = '⚠️ Your browser doesn’t support speech recognition. You can still run the interview by <b>typing your answers</b>. Chrome or Edge are recommended for voice.';
  } else if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    warn.hidden = false;
    warn.innerHTML = '⚠️ Microphone access isn’t available here — use the preview’s “open in new tab” option, or answer by typing.';
  } else {
    warn.hidden = true;
  }
  $('mic-test-result').textContent = state.micOk ? '✅ Microphone ready.' : '';
}

async function micTest() {
  const out = $('mic-test-result');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    out.textContent = '⚠️ No microphone API available here.';
    return;
  }
  out.textContent = '…requesting microphone…';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    state.micOk = true;
    out.textContent = '✅ Microphone ready. Voice answers will work.';
  } catch (e) {
    state.micOk = false;
    out.textContent = '⚠️ Microphone blocked. You can type answers instead, or allow the mic and re-test.';
  }
}

// ============================================================
// INTERVIEW
// ============================================================
async function beginInterview() {
  const job = getJob(state.jobId);
  state.engine = new InterviewEngine(job, state.difficulty, state.length);
  state.phase = 'speaking';
  state.typedMode = false;
  state.sessionStart = Date.now();

  const d = DIFFICULTIES[state.difficulty];
  $('iv-job-chip').textContent = `${job.emoji} ${job.title}`;
  $('iv-diff-chip').textContent = `${d.label} — ${d.mode}`;
  $('iv-persona-name').textContent = d.persona.name;
  $('iv-persona-title').textContent = `${d.persona.title} · your interviewer`;
  $('iv-log').innerHTML = '';
  $('iv-transcript-final').textContent = '';
  $('iv-transcript-interim').textContent = '';
  $('iv-hint').hidden = true;
  $('typed-panel').hidden = true;
  $('iv-banner').hidden = true;
  updateMuteBtn();

  // session clock
  clearInterval(state.sessionIv);
  state.sessionIv = setInterval(() => {
    $('iv-session-time').textContent = fmtTime((Date.now() - state.sessionStart) / 1000);
  }, 1000);

  goto('interview');
  timer.reset();
  await warmMic();
  if (!stt.supported || !state.micOk) {
    const banner = $('iv-banner');
    banner.hidden = false;
    banner.innerHTML = !stt.supported
      ? '🎤 Voice input isn’t supported in this browser — <b>type your answers</b> below the mic.'
      : '🎤 Microphone unavailable — <b>type your answers</b> below the mic.';
    enableTypedMode(true);
  }

  cues.click();
  setAvatar('speaking');
  $('iv-state-label').textContent = 'The interviewer is introducing themselves…';
  await tts.speak(state.engine.begin());
  askCurrent();
}

async function warmMic() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { state.micOk = false; return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.micStream = stream;
    setupWaveform(stream);
    state.micOk = true;
  } catch {
    state.micOk = false;
    stopWaveform();
  }
}

function releaseMic() {
  try { state.micStream && state.micStream.getTracks().forEach((t) => t.stop()); } catch { /* noop */ }
  state.micStream = null;
  stopWaveform();
}

// ---------- waveform ----------
let analyser = null, waveRAF = null, waveData = null;
function setupWaveform(stream) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    const src = ac.createMediaStreamSource(stream);
    analyser = ac.createAnalyser();
    analyser.fftSize = 64;
    src.connect(analyser);
    waveData = new Uint8Array(analyser.frequencyBinCount);
    const wave = $('wave');
    if (!wave.dataset.built) {
      for (let i = 0; i < 26; i++) {
        const b = document.createElement('span');
        wave.appendChild(b);
      }
      wave.dataset.built = '1';
    }
    cancelAnimationFrame(waveRAF);
    const draw = () => {
      waveRAF = requestAnimationFrame(draw);
      if (!analyser) return;
      analyser.getByteFrequencyData(waveData);
      const bars = wave.children;
      for (let i = 0; i < bars.length; i++) {
        const v = waveData[Math.floor((i / bars.length) * waveData.length)] / 255;
        bars[i].style.height = `${Math.max(8, 8 + v * 42)}px`;
        bars[i].style.opacity = state.phase === 'listening' ? String(0.35 + v * 0.65) : '0.25';
      }
    };
    draw();
  } catch { analyser = null; }
}
function stopWaveform() {
  analyser = null;
  if (waveRAF) cancelAnimationFrame(waveRAF);
  const wave = $('wave');
  if (wave) [...wave.children].forEach((b) => { b.style.height = '8px'; b.style.opacity = '0.2'; });
}

// ---------- asking ----------
async function askCurrent() {
  const item = state.engine.current();
  if (!item) return endInterview();
  state.current = item;
  state.clarifyState = 0;
  state.hintShown = false;
  $('iv-hint').hidden = true;

  renderQuestion(item);
  state.phase = 'speaking';
  setAvatar('speaking');
  setControls();
  $('iv-state-label').textContent = item.isFollowUp ? 'Follow-up — the interviewer is speaking…' : 'The interviewer is speaking…';
  const spoken = item.isFollowUp ? item.text : (item.leadIn ? item.leadIn + ' ' : '') + item.text;
  await tts.speak(spoken);
  if (state.cutSpeech) { state.cutSpeech = false; startListening(); return; }
  if (state.phase !== 'speaking') return;
  startListening();
}

function renderQuestion(item) {
  const catLabels = {
    opening: 'Introduction', behavioral: 'Behavioral', technical: 'Technical / Role',
    situational: 'Situational', closing: 'Wrap-up', unexpected: 'Curveball',
  };
  const badge = $('iv-category-badge');
  badge.textContent = catLabels[item.category] || 'Question';
  badge.dataset.cat = item.category;
  $('iv-followup-badge').hidden = !item.isFollowUp;
  const prog = state.engine.progress();
  $('iv-progress').textContent = item.isFollowUp
    ? `Follow-up · Q${Math.min(prog.mainDone + 1, prog.mainTotal)} of ${prog.mainTotal}`
    : `Question ${Math.min(prog.mainDone + 1, prog.mainTotal)} of ${prog.mainTotal}`;
  const q = $('iv-question');
  q.textContent = item.text;
  q.classList.remove('anim');
  void q.offsetWidth; // restart animation
  q.classList.add('anim');
  $('iv-transcript-final').textContent = '';
  $('iv-transcript-interim').textContent = '';
  timer.reset();
}

function startListening() {
  if (state.phase === 'listening') return;
  const item = state.current;
  if (!item) return;
  state.phase = 'listening';
  state.listenStart = Date.now();
  state.answerStart = Date.now();
  state.lastSpeech = Date.now();

  if (!state.typedMode && stt.supported && state.micOk) {
    stt.onUpdate = onSpeechUpdate;
    stt.onError = () => {
      state.micOk = false;
      toast('Microphone error — switching to typed answers.');
      enableTypedMode(true);
    };
    stt.start();
  }
  timer.start(item.timeLimit, () => finishAnswer('timeout'));
  cues.recStart();
  setAvatar('listening');
  setControls();
  $('iv-state-label').textContent = state.typedMode
    ? 'Your turn — type your answer below.'
    : 'Your turn — answer out loud. Click the mic when you’re done.';
  startWatchdogs(item);
}

function onSpeechUpdate(finalText, interim) {
  $('iv-transcript-final').textContent = finalText;
  $('iv-transcript-interim').textContent = interim ? interim : '';
  if (finalText || interim) state.lastSpeech = Date.now();
}

// ---------- watchdogs: silence, hints, clarifications ----------
function startWatchdogs(item) {
  stopWatchdogs();
  const d = DIFFICULTIES[state.difficulty];
  const iv = setInterval(() => {
    if (state.phase !== 'listening') return;
    const now = Date.now();
    const words = wordCount(stt.text);
    if (words > 3 && now - state.lastSpeech > d.silenceLimit * 1000 && !state.typedMode) {
      return finishAnswer('silence');
    }
    if (d.hint && !state.hintShown && words <= 2 && !state.typedMode &&
        now - state.listenStart > Math.min(20000, item.timeLimit * 500)) {
      showHint();
    }
    if (d.clarify && state.clarifyState === 0 && words > 30 && !state.typedMode) {
      state.clarifyState = Math.random() < (d.id === 'expert' ? 0.5 : 0.38) ? 1 : 2;
      if (state.clarifyState === 1) doClarify();
    }
  }, 1000);
  state.intervals.push(iv);
}
function stopWatchdogs() {
  state.intervals.forEach(clearInterval);
  state.intervals = [];
}

async function showHint() {
  state.hintShown = true;
  const hint = $('iv-hint');
  $('iv-hint-text').textContent = rnd(HINTS);
  hint.hidden = false;
  stt.pause();
  await tts.speak($('iv-hint-text').textContent, { rate: 0.95 });
  state.lastSpeech = Date.now();
  if (state.phase === 'listening') stt.resume();
}

async function doClarify() {
  state.clarifyState = 2;
  const line = rnd(FOLLOWUP_TEMPLATES.clarify);
  stt.pause();
  toast('The interviewer jumps in with a clarification…', 2200);
  await tts.speak(line, { rate: DIFFICULTIES[state.difficulty].tts.rate * 1.05 });
  state.lastSpeech = Date.now();
  if (state.phase === 'listening') stt.resume();
}

// ---------- finishing an answer ----------
function finishAnswer(reason = 'manual') {
  if (state.phase !== 'listening') return;
  state.phase = 'processing';
  timer.stop();
  stopWatchdogs();
  cues.recStop();
  setAvatar('idle');
  $('iv-state-label').textContent = 'Analyzing your answer…';

  let text = '';
  if (state.typedMode) {
    text = $('typed-input').value;
    $('typed-input').value = '';
  } else {
    text = stt.stop();
  }
  const timeUsed = (Date.now() - state.answerStart) / 1000;
  const { record, next, finished } = state.engine.submitAnswer(text, { timeUsed, reason });
  addLogBlock(record);

  if (finished) {
    setTimeout(() => endInterview(), 400);
  } else {
    setTimeout(() => askCurrent(), 350);
  }
}

function addLogBlock(record) {
  const log = $('iv-log');
  const div = document.createElement('div');
  div.className = 'log-block' + (record.isFollowUp ? ' fu' : '');
  const score = record.analysis && !record.analysis.empty ? record.analysis.overall : null;
  const tag = record.isFollowUp ? 'Follow-up' : (record.category === 'closing' ? 'Wrap-up' : 'Q');
  div.innerHTML = `
    <div class="log-q"><span class="log-tag">${tag}</span>${escapeHtml(record.text)}</div>
    <div class="log-a">${record.answer ? escapeHtml(truncate(record.answer, 140)) : '<i>(no answer)</i>'}
      ${score !== null ? `<span class="log-score ${scoreClass(score)}">${score}</span>` : ''}</div>`;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const truncate = (s, n) => (s.length > n ? s.slice(0, n).trim() + '…' : s);
const scoreClass = (s) => (s >= 75 ? 'good' : s >= 55 ? 'mid' : 'bad');

// ---------- repeat / skip / mute / typed ----------
async function repeatQuestion() {
  if (!state.current || ['wrap'].includes(state.phase)) return;
  if (state.phase === 'listening') {
    stt.pause();
    await tts.speak(state.current.text);
    state.lastSpeech = Date.now();
    if (state.phase === 'listening') stt.resume();
  } else if (state.phase === 'speaking') {
    await tts.speak(state.current.text);
  }
}

function skipQuestion() {
  if (state.phase !== 'listening') return;
  timer.stop();
  stopWatchdogs();
  cues.recStop();
  stt.stop();
  state.phase = 'processing';
  setAvatar('idle');
  const { finished } = state.engine.skipCurrent();
  if (finished) setTimeout(() => endInterview(), 300);
  else setTimeout(() => askCurrent(), 300);
}

function updateMuteBtn() {
  const b = $('btn-mute');
  b.textContent = state.settings.muted ? '🔇' : '🔊';
  b.classList.toggle('off', state.settings.muted);
  b.title = state.settings.muted ? 'Unmute interviewer voice' : 'Mute interviewer voice';
}

function toggleMute() {
  state.settings.muted = !state.settings.muted;
  tts.setMuted(state.settings.muted);
  updateMuteBtn();
  saveSettings();
  toast(state.settings.muted ? 'Interviewer muted — questions still appear as text.' : 'Interviewer voice on.', 2000);
}

function enableTypedMode(on) {
  state.typedMode = on;
  $('typed-panel').hidden = !on;
  $('btn-type').classList.toggle('active', on);
  $('btn-mic').disabled = on;
  if (on) {
    if (state.phase === 'listening') { stt.stop(); }
    $('iv-state-label').textContent = 'Type your answer, then submit.';
  } else if (state.phase === 'listening') {
    stt.onUpdate = onSpeechUpdate;
    stt.start();
    state.answerStart = Date.now();
    state.lastSpeech = Date.now();
  }
}

// ---------- avatar / controls ----------
function setAvatar(mode) {
  const orb = $('iv-avatar');
  orb.dataset.mode = mode;
  const labels = { speaking: '🗣️', listening: '👂', idle: '🧑‍💼', thinking: '🤔' };
  orb.querySelector('.orb-icon').textContent = labels[mode] || '🧑‍💼';
}

function setControls() {
  const listening = state.phase === 'listening';
  $('btn-finish').disabled = !listening;
  $('btn-hint').disabled = !listening || !DIFFICULTIES[state.difficulty].hint;
  $('btn-repeat').disabled = !['listening', 'speaking'].includes(state.phase);
  $('btn-skip').disabled = !listening;
  $('btn-mic').classList.toggle('live', listening);
  $('btn-mic').setAttribute('aria-pressed', String(listening));
}

// ---------- mic button ----------
function micPressed() {
  if (state.phase === 'speaking') {
    state.cutSpeech = true;
    tts.cancel();
  } else if (state.phase === 'listening') {
    finishAnswer('manual');
  } else if (state.phase === 'processing') {
    toast('One moment — still analyzing…', 1500);
  }
}

// ---------- end / quit ----------
async function endInterview() {
  state.phase = 'wrap';
  stopWatchdogs();
  timer.reset();
  clearInterval(state.sessionIv);
  releaseMic();
  setAvatar('idle');
  $('iv-state-label').textContent = 'Interview complete.';
  cues.done();
  const result = state.engine.results();
  await tts.speak(state.engine.wrap());
  const saved = History.save(result);
  renderResults(saved, { readOnly: false });
  goto('results');
  renderHistory();
}

function quitPrompt() {
  openModal(
    'End this interview early?',
    'You can score what you’ve answered so far, or keep going. In a real interview, walking out has consequences — here it just means partial feedback.',
    'End & see results',
    'Keep going',
    () => {
      closeModal();
      stopWatchdogs();
      timer.stop();
      clearInterval(state.sessionIv);
      stt.stop();
      tts.cancel();
      cues.recStop();
      releaseMic();
      const result = state.engine.partialResults();
      const saved = History.save(result);
      renderResults(saved, { readOnly: false });
      goto('results');
      renderHistory();
    },
  );
}

// ============================================================
// RESULTS
// ============================================================
function renderResults(res, { readOnly = false } = {}) {
  state.readOnly = readOnly;
  state.historyView = res;

  $('res-title').textContent = `${res.jobTitle || getJob(state.jobId).title}`;
  $('res-subtitle').textContent = `${res.difficultyLabel} · Interviewer: ${res.interviewer} · ${new Date(res.date).toLocaleString()}`;
  $('res-incomplete').hidden = !res.incomplete;

  // ring
  const ring = $('res-ring-arc');
  const C = 2 * Math.PI * 54;
  ring.style.strokeDasharray = String(C);
  ring.style.strokeDashoffset = String(C);
  setTimeout(() => { ring.style.strokeDashoffset = String(C * (1 - (res.overall || 0) / 100)); }, 60);
  $('res-overall').textContent = String(res.overall ?? 0);
  ring.classList.remove('good', 'mid', 'bad');
  ring.classList.add(res.overall >= 75 ? 'good' : res.overall >= 55 ? 'mid' : 'bad');

  const grade = $('res-grade');
  grade.textContent = res.grade + (res.incomplete ? '' : '');
  grade.className = 'grade-badge ' + scoreClass(res.overall >= 75 ? 80 : res.overall >= 55 ? 60 : 40);
  $('res-grade-note').textContent = res.gradeNote;

  $('res-meta').innerHTML = `
    <span class="chip">📝 ${res.answered} answer${res.answered === 1 ? '' : 's'}</span>
    <span class="chip">✍️ ${res.wordCount || 0} words</span>
    <span class="chip">⏱ ${fmtTime((res.durationMs || 0) / 1000)}</span>
    ${res.incomplete ? '<span class="chip chip-warn">partial session</span>' : ''}`;

  // dims
  const dimLabels = { clarity: 'Clarity', specificity: 'Specificity', relevance: 'Relevance', structure: 'Structure (STAR)', confidence: 'Confidence' };
  const dimsBox = $('res-dims');
  dimsBox.innerHTML = '';
  const dims = res.dims || {};
  for (const [k, label] of Object.entries(dimLabels)) {
    const v = dims[k] ?? 0;
    const row = document.createElement('div');
    row.className = 'dim-row';
    row.innerHTML = `
      <span class="dim-label">${label}</span>
      <div class="dim-track"><div class="dim-fill ${scoreClass(v)}" style="width:0%"></div></div>
      <span class="dim-val">${v}</span>`;
    dimsBox.appendChild(row);
    setTimeout(() => { row.querySelector('.dim-fill').style.width = `${v}%`; }, 120);
  }

  // skills mentioned
  const skills = res.skillsMentioned || [];
  const sk = $('res-skills');
  sk.innerHTML = skills.length
    ? `<div class="sk-title">Role signals you hit:</div>` + skills.map((s) => `<span class="chip chip-good">${escapeHtml(s)}</span>`).join('')
    : '<div class="sk-title sk-none">Few role-specific terms came up — weave in the skills this role expects.</div>';

  // grouped questions
  const groups = [];
  for (const r of res.records || []) {
    if (!r.isFollowUp || !groups.length) groups.push({ main: r, fus: [] });
    else groups[groups.length - 1].fus.push(r);
  }
  const qbox = $('res-questions');
  qbox.innerHTML = '';
  groups.forEach((g, i) => {
    const details = document.createElement('details');
    details.className = 'qa';
    if (i === 0) details.open = true;
    const a = g.main.analysis;
    const overall = a && !a.empty ? a.overall : 0;
    details.innerHTML = `
      <summary>
        <span class="qa-num">${i + 1}</span>
        <span class="qa-text">${escapeHtml(truncate(g.main.text, 90))}</span>
        <span class="qa-score ${scoreClass(overall)}">${overall}</span>
      </summary>
      <div class="qa-body">
        <div class="qa-full-q">${escapeHtml(g.main.text)}</div>
        <div class="qa-answer">${g.main.answer ? escapeHtml(g.main.answer) : '<i>(no answer recorded)</i>'}</div>
        ${a && a.feedback ? `<ul class="qa-feedback">${a.feedback.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>` : ''}
        <div class="qa-fineprint">answered in ${fmtTime(g.main.timeUsed || 0)} · ended by ${g.main.endedBy}</div>
        ${g.fus.map((f, j) => {
          const fa = f.analysis;
          const fo = fa && !fa.empty ? fa.overall : 0;
          return `
          <div class="fu-block">
            <div class="fu-q">↳ ${escapeHtml(f.text)}</div>
            <div class="qa-answer">${f.answer ? escapeHtml(f.answer) : '<i>(no answer recorded)</i>'}</div>
            <div class="fu-meta">follow-up score <span class="qa-score ${scoreClass(fo)}">${fo}</span> · ${fmtTime(f.timeUsed || 0)}</div>
          </div>`;
        }).join('')}
      </div>`;
    qbox.appendChild(details);
  });

  $('btn-retry').textContent = readOnly ? 'Retry this setup' : 'Retry same setup';
}

function downloadTranscript() {
  const res = state.historyView;
  if (!res) return;
  const lines = [];
  lines.push(`INTERVIEW SIMULATOR — TRANSCRIPT`);
  lines.push(`${res.jobTitle} · ${res.difficultyLabel} · Interviewer: ${res.interviewer}`);
  lines.push(`${new Date(res.date).toLocaleString()} · Overall: ${res.overall}/100 (${res.grade})`);
  lines.push('='.repeat(60));
  let i = 0;
  for (const r of res.records || []) {
    if (!r.isFollowUp) { i++; lines.push(`\n[Q${i}${r.isFollowUp ? '' : ''}] (${r.category}) ${r.text}`); }
    else lines.push(`\n  [Follow-up] ${r.text}`);
    lines.push(`  You: ${r.answer || '(no answer)'}`);
    if (r.analysis && !r.analysis.empty) lines.push(`  Score: ${r.analysis.overall}/100 · ${JSON.stringify(r.analysis.dims)}`);
  }
  lines.push(`\nOverall: ${res.overall}/100 — ${res.grade}`);
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `interview-${res.jobId}-${res.difficulty}-${new Date(res.date).toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ============================================================
// HISTORY (home)
// ============================================================
function renderHistory() {
  const list = History.all();
  const box = $('history-list');
  $('history-empty').hidden = list.length > 0;
  $('btn-clear-history').hidden = list.length === 0;
  box.innerHTML = '';
  for (const h of list.slice(0, 8)) {
    const card = document.createElement('button');
    card.className = 'history-card';
    card.innerHTML = `
      <div class="h-score ${scoreClass(h.overall)}">${h.overall}</div>
      <div class="h-main">
        <div class="h-title">${escapeHtml(h.jobTitle)} <span class="h-diff">${escapeHtml(h.difficultyLabel)}</span></div>
        <div class="h-sub">${h.grade} · ${h.answered} answers · ${new Date(h.date).toLocaleDateString()} ${new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
      </div>
      <div class="h-actions"><span class="h-del" data-id="${h.id}" title="Delete">✕</span></div>`;
    card.onclick = (e) => {
      if (e.target.classList.contains('h-del')) {
        History.remove(h.id);
        renderHistory();
        return;
      }
      renderResults(h, { readOnly: true });
      goto('results');
    };
    box.appendChild(card);
  }
}

// ============================================================
// MODAL
// ============================================================
function openModal(title, text, okLabel, cancelLabel, onOk) {
  $('modal-title').textContent = title;
  $('modal-text').textContent = text;
  $('btn-modal-ok').textContent = okLabel;
  $('btn-modal-cancel').textContent = cancelLabel;
  $('modal').classList.add('open');
  $('btn-modal-ok').onclick = onOk;
  $('btn-modal-cancel').onclick = closeModal;
}
function closeModal() { $('modal').classList.remove('open'); }

// ============================================================
// SETTINGS persistence
// ============================================================
const SKEY = 'interview-sim-settings-v1';
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(SKEY) || '{}');
    state.settings = { voice: s.voice || '', muted: !!s.muted, cues: s.cues !== false };
  } catch { /* defaults */ }
  tts.setPreferred(state.settings.voice);
  tts.setMuted(state.settings.muted);
  cues.enabled = state.settings.cues;
  updateMuteBtn();
}
function saveSettings() {
  try { localStorage.setItem(SKEY, JSON.stringify(state.settings)); } catch { /* noop */ }
  tts.setPreferred(state.settings.voice);
  tts.setMuted(state.settings.muted);
  cues.enabled = state.settings.cues;
}

// ============================================================
// WIRING
// ============================================================
function wire() {
  $('btn-start').onclick = () => { cues.click(); renderPreflight(); goto('preflight'); };
  $('btn-pf-back').onclick = () => goto('home');
  $('btn-begin').onclick = () => beginInterview();

  document.querySelectorAll('.seg-btn').forEach((b) => {
    b.onclick = () => {
      state.length = b.dataset.len;
      cues.click();
      document.querySelectorAll('.seg-btn').forEach((x) => x.classList.toggle('active', x === b));
      const d = DIFFICULTIES[state.difficulty];
      const mult = state.length === 'short' ? 0.5 : state.length === 'full' ? 1.5 : 1;
      const nQ = 2 + Math.round(d.rounds.behavioral * mult) + Math.round(d.rounds.technical * mult) + Math.round(d.rounds.situational * mult);
      $('pf-rounds').textContent = `~${nQ} questions (+ follow-ups)`;
    };
  });

  $('btn-mic-test').onclick = micTest;
  $('voice-select').onchange = (e) => { state.settings.voice = e.target.value; saveSettings(); };
  $('toggle-voice').onchange = (e) => { state.settings.muted = !e.target.checked; saveSettings(); };
  $('toggle-cues').onchange = (e) => { state.settings.cues = e.target.checked; saveSettings(); };

  // interview controls
  $('btn-mic').onclick = micPressed;
  $('btn-finish').onclick = () => finishAnswer('manual');
  $('btn-repeat').onclick = repeatQuestion;
  $('btn-skip').onclick = skipQuestion;
  $('btn-hint').onclick = showHint;
  $('btn-mute').onclick = toggleMute;
  $('btn-type').onclick = () => enableTypedMode(!state.typedMode);
  $('btn-typed-submit').onclick = () => { if (state.phase === 'listening') finishAnswer('typed'); };
  $('btn-quit').onclick = quitPrompt;
  $('btn-modal-x').onclick = closeModal;

  // results
  $('btn-home').onclick = () => { renderHome(); goto('home'); };
  $('btn-retry').onclick = () => {
    if (state.historyView) {
      state.jobId = state.historyView.jobId || state.jobId;
      state.difficulty = state.historyView.difficulty || state.difficulty;
    }
    renderHome();
    renderPreflight();
    goto('preflight');
  };
  $('btn-download').onclick = downloadTranscript;
  $('btn-clear-history').onclick = () => {
    openModal('Clear all history?', 'This permanently removes every saved interview result from this browser.', 'Clear history', 'Cancel', () => {
      History.clear();
      closeModal();
      renderHistory();
    });
  };

  // keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (state.screen !== 'interview') return;
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
    if (e.code === 'Space') { e.preventDefault(); micPressed(); }
    if (e.key === 'r' || e.key === 'R') repeatQuestion();
  });

  // STT support banner on home
  if (!stt.supported) {
    $('home-stt-note').hidden = false;
  }
}

// ============================================================
// INIT
// ============================================================
function init() {
  loadSettings();
  renderHome();
  renderHistory();
  wire();
  // voices may load late in some browsers — refresh picker when they arrive
  if (tts.supported) {
    setTimeout(() => { if (state.screen === 'preflight') renderPreflight(); }, 800);
  }
}

init();
