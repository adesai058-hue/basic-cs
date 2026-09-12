// ============================================================
// InterviewEngine — plans the question queue, generates adaptive
// follow-ups from the user's answers, scores each answer, and
// assembles the final evaluation. Pure logic, no DOM.
// ============================================================

import { DIFFICULTIES, OPENINGS, CLOSING, SHARED_BEHAVIORAL, UNEXPECTED_POOL, FOLLOWUP_TEMPLATES, LEADINS } from '../data/shared.js';
import { jobSkillKeywords } from '../data/jobs.js';
import { analyzeAnswer, extractTopic } from './analysis.js';

const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = () => Math.random();

export class InterviewEngine {
  /**
   * @param {object} job          a JOBS entry
   * @param {string} difficultyId easy|medium|hard|expert
   * @param {string} lengthPref   short|standard|full
   */
  constructor(job, difficultyId, lengthPref = 'standard') {
    this.job = job;
    this.diff = DIFFICULTIES[difficultyId];
    this.skillKeywords = jobSkillKeywords(job);
    this.records = [];          // every answered item (main + follow-up)
    this._usedIds = new Set();
    this._fuCount = {};         // parentId -> follow-ups asked
    this.queue = this._plan(lengthPref);
    this.idx = 0;
    this.finished = false;
    this.totalAsked = 0;
    this.sessionStart = null;
  }

  // ---------- planning ----------

  _plan(lengthPref) {
    const d = this.diff;
    const mult = lengthPref === 'short' ? 0.5 : lengthPref === 'full' ? 1.5 : 1;
    const want = {
      behavioral: Math.max(1, Math.round(d.rounds.behavioral * mult)),
      technical: Math.max(1, Math.round(d.rounds.technical * mult)),
      situational: Math.max(1, Math.round(d.rounds.situational * mult)),
    };

    const opening = this._pickOpening();
    const middles = [];
    const behaviorals = this._drawPool([...this.job.behavioral, ...SHARED_BEHAVIORAL], want.behavioral, 'behavioral');
    const technicals = this._drawPool(this.job.technical, want.technical, 'technical');
    const situationals = this._drawPool(this.job.situational, want.situational, 'situational');
    middles.push(...behaviorals, ...technicals, ...situationals);

    // Expert mode: swap one middle question for something unpredictable.
    if (d.unexpected && middles.length >= 3 && rand() < 0.45) {
      const pos = 1 + Math.floor(rand() * (middles.length - 1));
      const u = rnd(UNEXPECTED_POOL);
      middles[pos] = { ...u, t: u.text, id: `u-${(u.text || '').slice(0, 18)}` };
    }

    this._shuffle(middles);
    const closing = { ...CLOSING, id: 'closing', timeLimit: CLOSING.timeLimit };

    return [opening, ...middles, closing].map((q) => this._finalize(q));
  }

  _pickOpening() {
    const candidates = OPENINGS.filter((o) => Math.abs(o.tier - this.diff.rank) <= 1);
    const o = rnd(candidates.length ? candidates : OPENINGS);
    return { ...o, id: 'opening', category: 'opening', tier: this.diff.rank };
  }

  _drawPool(pool, n, category) {
    const candidates = pool.filter((q) => this.diff.tiers.includes(this._tierName(q.tier)) && !this._usedIds.has(q.t));
    // Shuffle first for variety, then prefer questions closest to the
    // selected difficulty (stable sort keeps the shuffle among ties).
    this._shuffle(candidates);
    candidates.sort((a, b) => Math.abs(a.tier - this.diff.rank) - Math.abs(b.tier - this.diff.rank));
    const source = candidates.length >= n ? candidates : pool.filter((q) => !this._usedIds.has(q.t));
    const picked = source.slice(0, n);
    for (const p of picked) this._usedIds.add(p.t);
    return picked.map((q) => ({ ...q, category }));
  }

  _tierName(tier) {
    return tier <= 1 ? 'easy' : tier === 2 ? 'medium' : tier === 3 ? 'hard' : 'expert';
  }

  _finalize(q) {
    const [lo, hi] = this.diff.time;
    const span = hi - lo;
    const base = q.timeLimit || Math.round(lo + rand() * span);
    return {
      id: q.id || `${q.category}-${q.t}`,
      category: q.category || 'behavioral',
      tier: q.tier || this.diff.rank,
      text: q.t || q.text,
      topics: q.topics || [],
      timeLimit: base,
      isFollowUp: false,
      leadIn: rnd(LEADINS[this.diff.id] || LEADINS.medium),
    };
  }

  _shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ---------- flow ----------

  begin() {
    this.sessionStart = Date.now();
    return this.diff.intro;
  }

  /** The item currently on the block, or null when done. */
  current() {
    if (this.finished || this.idx >= this.queue.length) return null;
    return this.queue[this.idx];
  }

  progress() {
    const mainTotal = this.queue.filter((q) => !q.isFollowUp).length;
    const mainDone = this.records.filter((r) => !r.isFollowUp).length;
    return { mainDone, mainTotal, asked: this.totalAsked };
  }

  /**
   * Submit the answer for the current item.
   * @returns {{ record, next, finished }}
   */
  submitAnswer(text, meta = {}) {
    const item = this.current();
    if (!item) return { record: null, next: null, finished: true };
    const analysis = analyzeAnswer(text, {
      timeLimit: item.timeLimit,
      topics: item.topics,
      skillKeywords: this.skillKeywords,
      weights: this.job.weights,
    });
    const record = {
      ...item,
      answer: (text || '').trim(),
      analysis,
      timeUsed: Math.round(meta.timeUsed || 0),
      endedBy: meta.reason || 'submit',
      followUps: [],
    };
    this.records.push(record);
    this.totalAsked++;
    this.idx++;

    // Adaptive follow-up decision
    const fu = this._maybeFollowUp(item, record);
    if (fu) {
      this.queue.splice(this.idx, 0, fu);
    }

    const next = this.current();
    this.finished = !next;
    return { record, next, finished: this.finished };
  }

  /** Mark the current question as skipped (moves on without an answer). */
  skipCurrent() {
    const item = this.current();
    if (!item) return { record: null, next: null, finished: true };
    return this.submitAnswer('', { reason: 'skipped', timeUsed: 0 });
  }

  _maybeFollowUp(item, record) {
    const d = this.diff;
    if (item.category === 'closing' || item.isFollowUp && this._fuCount[item.parentId] >= d.maxFollowUps + 1) return null;
    if (item.isFollowUp) {
      // chained follow-up only on hard/expert
      if (d.rank < 3) return null;
    }
    const parentId = item.isFollowUp ? item.parentId : item.id;
    const used = this._fuCount[parentId] || 0;
    if (used >= d.maxFollowUps) return null;

    const a = record.analysis;
    const weak = a.empty || a.wordCount < Math.max(8, a.expectedWords * 0.3) || a.dims.clarity < 38;

    if (weak) {
      if (d.challenge) {
        this._fuCount[parentId] = used + 1;
        return this._makeFollowUp(parentId, item, rnd(FOLLOWUP_TEMPLATES.weakChallenge), true);
      }
      if (d.hint && rand() < 0.6) {
        this._fuCount[parentId] = used + 1;
        return this._makeFollowUp(parentId, item, rnd(FOLLOWUP_TEMPLATES.weakGentle), false);
      }
      return null;
    }

    if (rand() >= d.followUpChance && !item.isFollowUp) return null;
    // Follow-ups on follow-ups: only when the answer is rich and mode is tough.
    if (item.isFollowUp && rand() > d.followUpChance * 0.6) return null;

    let kind;
    if (a.numbers >= 1 && rand() < 0.5) kind = 'lesson';
    else if (a.topicsHit && a.topicsHit.length && rand() < 0.6) kind = 'deep';
    else if (rand() < 0.3) kind = 'role';
    else kind = rand() < 0.5 ? 'impact' : 'deep';

    let tmpl;
    if (kind === 'deep' || kind === 'challenge') {
      const topic = extractTopic(record.answer, this.skillKeywords, item.topics);
      tmpl = rnd(FOLLOWUP_TEMPLATES[kind]).replaceAll('{topic}', topic);
    } else {
      tmpl = rnd(FOLLOWUP_TEMPLATES[kind]);
    }
    this._fuCount[parentId] = used + 1;
    return this._makeFollowUp(parentId, item, tmpl, d.challenge);
  }

  _makeFollowUp(parentId, parent, text, demanding) {
    const mainTime = parent.isFollowUp ? Math.round(parent.timeLimit / 0.7) : parent.timeLimit;
    return {
      id: `${parentId}-fu${this._fuCount[parentId]}`,
      parentId,
      category: parent.category,
      tier: parent.tier,
      text,
      topics: parent.topics,
      isFollowUp: true,
      timeLimit: Math.max(15, Math.round(mainTime * 0.7)),
      demanding,
      leadIn: '',
    };
  }

  /** Spoken wrap line when the interview ends. */
  wrap() {
    return this.diff.wrap;
  }

  // ---------- results ----------

  results() {
    const scored = this.records.filter((r) => r.category !== 'closing');
    const dims = { clarity: 0, specificity: 0, relevance: 0, confidence: 0, structure: 0 };
    let overall = 0;
    let words = 0;
    let answered = 0;
    const skillsMentioned = new Set();

    for (const r of scored) {
      if (r.analysis.empty) continue;
      answered++;
      overall += r.analysis.overall;
      words += r.analysis.wordCount;
      for (const k of Object.keys(dims)) dims[k] += r.analysis.dims[k];
      for (const s of r.analysis.skillsHit) skillsMentioned.add(s);
    }
    if (answered > 0) {
      for (const k of Object.keys(dims)) dims[k] = Math.round(dims[k] / answered);
      overall = Math.round(overall / answered);
    }

    const bar = this.diff.gradeBar;
    let grade, gradeNote;
    if (overall >= bar.strong) { grade = 'Strong Hire'; gradeNote = 'You would advance with confidence.'; }
    else if (overall >= bar.hire) { grade = 'Hire'; gradeNote = 'A solid pass — tighten the weak spots and you stand out.'; }
    else if (overall >= bar.lean) { grade = 'Leaning Hire'; gradeNote = 'Promising but inconsistent. Focus on specificity and structure.'; }
    else { grade = 'Needs Preparation'; gradeNote = 'Keep practicing — work through the feedback question by question.'; }

    const durationMs = this.sessionStart ? Date.now() - this.sessionStart : 0;
    return {
      overall, dims, grade, gradeNote,
      wordCount: words,
      answered,
      skipped: scored.filter((r) => !r.analysis.empty).length !== scored.length ? scored.length - answered : 0,
      skillsMentioned: [...skillsMentioned],
      durationMs,
      records: this.records,
      jobId: this.job.id,
      jobTitle: this.job.title,
      difficulty: this.diff.id,
      difficultyLabel: `${this.diff.label} — ${this.diff.mode}`,
      interviewer: this.diff.persona.name,
      date: new Date().toISOString(),
    };
  }

  /** Partial results when the user quits mid-interview. */
  partialResults() {
    const res = this.results();
    res.incomplete = true;
    res.grade = 'Incomplete';
    res.gradeNote = `You ended the interview after ${res.answered} answer${res.answered === 1 ? '' : 's'}. Scores reflect what was answered.`;
    return res;
  }
}
