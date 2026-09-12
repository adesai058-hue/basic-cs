// ============================================================
// Lightweight natural-language analysis used to score answers
// and extract follow-up topics. Pure functions, no DOM.
// ============================================================

const STOPWORDS = new Set(('a,an,the,and,or,but,if,then,so,because,as,of,at,by,for,with,about,against,between,into,' +
  'through,during,before,after,above,below,to,from,up,down,in,out,on,off,over,under,again,further,once,here,there,' +
  'when,where,why,how,all,any,both,each,few,more,most,other,some,such,no,nor,not,only,own,same,than,too,very,can,' +
  'will,just,should,now,am,is,are,was,were,be,been,being,have,has,had,having,do,does,did,doing,would,could,ought,' +
  'i,me,my,myself,we,us,our,ours,ourselves,you,your,yours,yourself,yourselves,he,him,his,she,her,hers,it,its,they,' +
  'them,their,theirs,what,which,who,whom,this,that,these,those,also,get,got,make,made,really,lot,lots,well,like,' +
  'one,two,first,second,new,good,bad,best,worse,thing,things,way,ways,part,parts,worked,work,working,go,going,went,' +
  'done,doing,say,said,says,see,seen,look,looked,put,puts,take,took,use,used,using,try,tried,come,came,want,wanted,' +
  'know,knew,think,thought,tell,told,give,gave,find,found,feel,felt,need,needed,time,times,day,days,week,weeks,' +
  'month,months,year,years').split(','));

const FILLERS = new Set(['um', 'uh', 'umm', 'uhh', 'er', 'ah', 'hmm', 'like', 'basically', 'literally', 'stuff', 'yeah', 'okay', 'ok', 'anyways', 'anyway', 'somehow']);

const HEDGE_PATTERNS = [
  /\bi (?:guess|think|feel like|suppose|mean)\b/gi,
  /\b(?:maybe|probably|possibly|hopefully|sort of|kind of|i'm not sure|not really sure|or something|whatever)\b/gi,
];

const STAR_MARKERS = {
  situation: /\b(situation|context|at the time|we were|the (?:team|company|project|client|class) (?:was|were|had)|when i (?:was|joined|started)|back (?:then|when))\b/gi,
  task: /\b(my (?:job|task|role|responsibility)|was (?:responsible|asked|assigned)|needed to|had to|the goal|we needed|in charge)\b/gi,
  action: /\b(i (?:built|created|designed|wrote|led|organized|managed|analyzed|proposed|implemented|set up|tested|debugged|fixed|negotiated|decided|dove|started|took|ran|handled|reproduced|diagnosed|investigated|migrated|automated|measured|profiled|shipped|added|reduced|cut)|my first step|i decided|i suggested)\b/gi,
  result: /\b(result|outcome|in the end|eventually|improved|increased|reduced|saved|delivered|shipped|launched|learned|as a (?:result|consequence)|succeeded|failed|went from|dropped to|down to|on time|ahead of|landed|achieved|measured)\b/gi,
};

export function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s'\-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function contentTokens(text) {
  return tokenize(text).filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

/**
 * Extract the most salient topic noun from an answer for follow-ups.
 * Prefers: skill keywords from the job, longer content words, capitalized
 * mid-sentence tokens (tech names) — returns a displayable string.
 */
export function extractTopic(text, skillKeywords = [], questionTopics = []) {
  const lower = text || '';
  // 1. Job skill keyword hit (longest wins)
  let best = null;
  for (const kw of skillKeywords) {
    if (kw.length >= 4 && new RegExp(`\\b${escapeRe(kw)}\\b`, 'i').test(lower)) {
      if (!best || kw.length > best.length) best = kw;
    }
  }
  if (best) return best;
  // 2. Question topic mentioned
  for (const t of questionTopics) {
    const core = t.split(/\s+/)[0];
    if (core.length >= 4 && lower.includes(core)) return t;
  }
  // 3. Longest content token, tie-broken by position (earlier = more salient)
  const toks = contentTokens(lower).filter((t) => !FILLERS.has(t));
  if (!toks.length) return 'that';
  let top = toks[0];
  for (const t of toks) if (t.length > top.length) top = t;
  return top;
}

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

export function countMatches(text, regex) {
  const m = (text || '').match(regex);
  return m ? m.length : 0;
}

/**
 * Full analysis of one answer.
 * @returns dims {clarity, specificity, relevance, confidence, structure} in 0..100
 */
export function analyzeAnswer(text, ctx) {
  // ctx: { timeLimit, topics[], skillKeywords[], weights }
  const raw = (text || '').trim();
  const words = tokenize(raw);
  const wc = words.length;
  const lower = raw.toLowerCase();
  const content = contentTokens(raw);
  const contentSet = new Set(content);

  const expectedWords = Math.max(12, Math.round((ctx.timeLimit || 45) * 2.1)); // ~126 wpm
  const brevity = Math.min(1.15, wc / expectedWords);

  const fillerCount = words.filter((w) => FILLERS.has(w)).length;
  let hedgeCount = 0;
  for (const re of HEDGE_PATTERNS) hedgeCount += countMatches(lower, re);

  const numbers = countMatches(raw, /\b\d+(?:[.,]\d+)?\s?(?:%|percent|x|k|m|bn|billion|million|thousand|hours?|days?|weeks?|months?|users?|customers?|points?|dollars?)?\b/gi) +
    countMatches(lower, /\b(?:doubled|tripled|halved|half)\b/g);

  const topics = ctx.topics || [];
  const topicsHit = topics.filter((t) => {
    const core = t.split(/\s+/)[0];
    return core.length >= 4 && lower.includes(core);
  });
  const topicRatio = topics.length ? topicsHit.length / topics.length : 0.5;

  const skillKeywords = ctx.skillKeywords || [];
  let skillHits = 0;
  const skillsHitList = [];
  for (const kw of skillKeywords) {
    if (kw.length >= 3 && new RegExp(`\\b${escapeRe(kw)}\\b`, 'i').test(lower)) { skillHits++; skillsHitList.push(kw); }
  }

  let starHits = 0;
  for (const key of Object.keys(STAR_MARKERS)) starHits += countMatches(raw, STAR_MARKERS[key]) > 0 ? 1 : 0;

  const uniqueRatio = content.length ? contentSet.size / content.length : 0;

  const clarity = clamp(40 + 50 * Math.min(1, brevity) - fillerCount * 3 - hedgeCount * 2.5, 5, 98);
  const specificity = clamp(36 + numbers * 10 + skillHits * 6 + topicRatio * 24 + Math.min(14, uniqueRatio * 26), 5, 98);
  const relevance = clamp(30 + 55 * topicRatio + Math.min(15, skillHits * 5), 5, 98);
  const confidence = clamp(94 - fillerCount * 4.5 - hedgeCount * 5 + (wc >= expectedWords * 0.7 ? 4 : 0), 8, 98);
  const structure = clamp(30 + starHits * 13 + (wc >= expectedWords * 0.8 ? 8 : 0), 5, 98);

  const dims = { clarity, specificity, relevance, confidence, structure };
  const weights = ctx.weights || { clarity: 0.2, specificity: 0.25, relevance: 0.25, structure: 0.15, confidence: 0.15 };
  let overall = 0;
  for (const k of Object.keys(weights)) overall += (weights[k] || 0) * (dims[k] || 0);

  const empty = wc < 4;
  if (empty) {
    return {
      wordCount: wc, empty: true, dims: { clarity: 0, specificity: 0, relevance: 0, confidence: 0, structure: 0 },
      overall: 0, fillerCount, hedgeCount, numbers, skillsHit: [], topicsHit: [], starHits: 0,
      expectedWords, feedback: ['No real answer was captured for this one — it scores zero, as it would in a real interview.'],
    };
  }

  return {
    wordCount: wc,
    empty: false,
    dims: roundDims(dims),
    overall: Math.round(clamp(overall, 0, 100)),
    fillerCount,
    hedgeCount,
    numbers,
    skillsHit: skillsHitList,
    topicsHit,
    starHits,
    expectedWords,
    feedback: buildFeedback({ dims: roundDims(dims), wc, expectedWords, fillerCount, hedgeCount, numbers, skillHits, starHits }),
  };
}

function roundDims(d) {
  const out = {};
  for (const k of Object.keys(d)) out[k] = Math.round(d[k]);
  return out;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function buildFeedback({ dims, wc, expectedWords, fillerCount, hedgeCount, numbers, skillHits, starHits }) {
  const notes = [];
  const { clarity, specificity, relevance, confidence, structure } = dims;
  if (wc >= expectedWords * 0.85) notes.push('Good answer length — you used the time well.');
  else if (wc < expectedWords * 0.4) notes.push(`Quite brief (${wc} words vs ~${expectedWords} expected). Aim to fill more of the window with concrete detail.`);
  if (specificity >= 70) notes.push('Strong specificity — real details, names and numbers came through.');
  else if (specificity < 50) notes.push(numbers === 0 ? 'Add measurable outcomes: percentages, counts, timelines. Interviewers score numbers.' : 'Push past the summary — name the exact tools, steps, or decisions.');
  if (relevance >= 70) notes.push('Your answer tracked the question well.');
  else if (relevance < 50) notes.push('Drifted off-topic in places — re-anchor every answer to what was actually asked.');
  if (structure >= 65) notes.push('Clear STAR-style structure: situation, action, result.');
  else if (structure < 45) notes.push('Structure it as: situation → what YOU did → the result. It makes answers far easier to score.');
  if (confidence >= 75) notes.push('Confident, low-hesitation delivery.');
  else if (confidence < 55) notes.push(`Hedging and filler detected${fillerCount + hedgeCount ? ` (${fillerCount + hedgeCount} instances)` : ''} — replace "I guess / kind of" with plain statements.`);
  if (notes.length < 2) notes.push('Solid baseline — tighten the story and lead with the outcome.');
  return notes.slice(0, 3);
}

export { STAR_MARKERS, STOPWORDS };
