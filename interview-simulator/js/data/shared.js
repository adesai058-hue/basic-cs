// ============================================================
// Shared question banks, difficulty configuration, personas,
// and adaptive follow-up template banks.
// Job-specific pools live in jobs.js; these are used by all jobs.
// ============================================================

export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    rank: 1,
    label: 'Easy',
    mode: 'Practice',
    tagline: 'Friendly, patient and encouraging. Generous time, gentle hints.',
    time: [60, 90],
    timeNote: '60–90s per answer',
    tts: { rate: 0.95, pitch: 1.08 },
    persona: {
      name: 'Sarah Mitchell',
      title: 'People & Culture Lead',
      style: 'Warm, patient, encouraging. Wants you to succeed.',
    },
    rounds: { behavioral: 2, technical: 2, situational: 1 },
    followUpChance: 0.25,
    maxFollowUps: 1,
    hint: true,
    clarify: false,
    challenge: false,
    unexpected: false,
    // Easy pulls simple (tier-1) questions first; tier-2 is allowed so
    // every job has enough technical/situational material in practice mode.
    tiers: ['easy', 'medium'],
    silenceLimit: 14,          // seconds of silence before we gently wrap the answer
    gradeBar: { strong: 75, hire: 60, lean: 45 },
    intro:
      "Hi, great to meet you! I'm Sarah Mitchell, and I lead hiring here. Don't be nervous — this is a friendly practice session. There are no trick questions, take your time, and if you get stuck, just talk me through your thinking. Ready? Let's start.",
    wrap:
      "And that's everything I needed! You did genuinely well today — thank you for your answers. Your feedback report is ready, so take a look and keep practicing.",
  },
  medium: {
    id: 'medium',
    rank: 2,
    label: 'Medium',
    mode: 'Standard',
    tagline: 'A professional, neutral interview. Realistic and balanced.',
    time: [45, 60],
    timeNote: '45–60s per answer',
    tts: { rate: 1.0, pitch: 1.0 },
    persona: {
      name: 'David Chen',
      title: 'Engineering Manager',
      style: 'Professional, neutral, focused. Minimal assistance.',
    },
    rounds: { behavioral: 2, technical: 2, situational: 1 },
    followUpChance: 0.5,
    maxFollowUps: 1,
    hint: false,
    clarify: false,
    challenge: false,
    unexpected: false,
    tiers: ['easy', 'medium'],
    silenceLimit: 10,
    gradeBar: { strong: 78, hire: 63, lean: 48 },
    intro:
      "Thanks for joining me today. I'm David Chen, engineering manager. This will be a standard interview — about six questions, mixing experience, role knowledge and judgment. Answer as concretely as you can, and I may ask you to go deeper. Shall we begin?",
    wrap:
      "That covers everything on my list. Thank you for your time today — your evaluation is ready for review.",
  },
  hard: {
    id: 'hard',
    rank: 3,
    label: 'Hard',
    mode: 'Challenging',
    tagline: 'Serious and demanding. Sharper questions, less time, real follow-ups.',
    time: [30, 45],
    timeNote: '30–45s per answer',
    tts: { rate: 1.1, pitch: 0.95 },
    persona: {
      name: 'Rachel Torres',
      title: 'Senior Director',
      style: 'Serious, direct, demanding. Probes every claim.',
    },
    rounds: { behavioral: 1, technical: 3, situational: 1 },
    followUpChance: 0.7,
    maxFollowUps: 2,
    hint: false,
    clarify: true,
    challenge: true,
    unexpected: false,
    tiers: ['medium', 'hard'],
    silenceLimit: 8,
    gradeBar: { strong: 80, hire: 65, lean: 50 },
    intro:
      "Good to have you. I'm Rachel Torres. I'll be straightforward: this will be a demanding conversation. I expect specific examples and clear reasoning — if an answer is vague, I will push on it. Let's not waste time. First question.",
    wrap:
      "That's all I have. We'll be in touch. Your evaluation is ready — read it closely, especially where the answers were thin.",
  },
  expert: {
    id: 'expert',
    rank: 4,
    label: 'Expert',
    mode: 'Real Interview',
    tagline: 'High-pressure panel realism. No hints. Relentless, fair follow-ups.',
    time: [20, 30],
    timeNote: '20–30s per answer',
    tts: { rate: 1.16, pitch: 0.88 },
    persona: {
      name: 'Marcus Webb',
      title: 'VP & Panel Lead',
      style: 'Confident, serious, intimidating but fair. No hints, no hand-holding.',
    },
    rounds: { behavioral: 1, technical: 2, situational: 2 },
    followUpChance: 0.85,
    maxFollowUps: 2,
    hint: false,
    clarify: true,
    challenge: true,
    unexpected: true,
    tiers: ['hard', 'expert'],
    silenceLimit: 7,
    gradeBar: { strong: 80, hire: 66, lean: 52 },
    intro:
      "Thank you for coming in. Marcus Webb. This is a final-round panel interview. Short answers, concrete examples, clear outcomes — that's what I score. I will interrupt if I need clarity, and I will challenge anything that sounds rehearsed. I'm not here to be unkind; I'm here to find out what you actually know. Begin.",
    wrap:
      "We're done. Thank you for your time. The panel's evaluation is ready — review it honestly. That's how you get better.",
  },
};

export const DIFFICULTY_ORDER = ['easy', 'medium', 'hard', 'expert'];

// ---------- Opening / closing (spoken at start & end) ----------

export const OPENINGS = [
  {
    tier: 1,
    text:
      "To warm up, tell me a little about yourself — your background, what you've been working on, and what you're hoping to do next.",
    topics: ['background', 'experience', 'motivation', 'skills'],
  },
  {
    tier: 2,
    text:
      "Let's start simple: walk me through your background and what makes you a fit for this role.",
    topics: ['background', 'experience', 'fit', 'skills'],
  },
  {
    tier: 3,
    text:
      "Two minutes of your background — and I mean relevant background. Why are you the right person for this job?",
    topics: ['background', 'fit', 'experience', 'value'],
  },
  {
    tier: 4,
    text:
      "Tell me about yourself — and make it count: relevant background, proof you can do this job, and why here. Go.",
    topics: ['background', 'fit', 'value', 'proof'],
  },
];

export const CLOSING = {
  category: 'closing',
  tier: 1,
  text: "That's everything from my side. Do you have any questions for me — about the role, the team, or how we work?",
  topics: ['questions', 'curiosity', 'role'],
  timeLimit: 30,
};

export const UNEXPECTED_POOL = [
  {
    tier: 4, category: 'unexpected',
    text: "Quick change of pace. If you had to teach me something genuinely complex in under a minute, what would you teach me?",
    topics: ['communication', 'clarity', 'teaching'],
  },
  {
    tier: 4, category: 'unexpected',
    text: "What's an opinion you hold about your field that most of your peers would disagree with?",
    topics: ['conviction', 'insight', 'independent thinking'],
  },
  {
    tier: 4, category: 'unexpected',
    text: "If I called the colleague who knows you best, what would they say is your biggest weakness — word for word?",
    topics: ['self awareness', 'weakness', 'honesty'],
  },
  {
    tier: 4, category: 'unexpected',
    text: "Rate your readiness for this role from one to ten, and defend that number.",
    topics: ['self assessment', 'honesty', 'confidence'],
  },
  {
    tier: 4, category: 'unexpected',
    text: "What's the last thing you changed your mind about — and what actually changed it?",
    topics: ['open mindedness', 'learning', 'reasoning'],
  },
  {
    tier: 4, category: 'unexpected',
    text: "You get one completely free day — no work, no study, no obligations. What do you do with it, and what does that say about you?",
    topics: ['personality', 'motivation', 'self awareness'],
  },
];

// ---------- Shared behavioral bank (used by every job) ----------
// t = question text, tier = 1..4, topics = keywords for relevance scoring.

export const SHARED_BEHAVIORAL = [
  // Tier 1 — easy
  { tier: 1, category: 'behavioral', t: "Tell me about a time you worked on something with a team. What was your part, and how did it go?", topics: ['teamwork', 'collaboration', 'role'] },
  { tier: 1, category: 'behavioral', t: "What's a strength you're proud of, and can you give me a quick example of it in action?", topics: ['strength', 'example', 'self awareness'] },
  { tier: 1, category: 'behavioral', t: "Tell me about a small accomplishment — a project, a class, anything — that you're genuinely proud of.", topics: ['achievement', 'pride', 'motivation'] },
  { tier: 1, category: 'behavioral', t: "Why did you choose this career path? What pulled you toward it?", topics: ['motivation', 'career', 'passion'] },
  { tier: 1, category: 'behavioral', t: "How do you usually go about learning something completely new?", topics: ['learning', 'curiosity', 'process'] },
  // Tier 2 — medium
  { tier: 2, category: 'behavioral', t: "Describe a time you missed a deadline or dropped the ball on something. What happened, and what did you do about it?", topics: ['deadline', 'failure', 'accountability'] },
  { tier: 2, category: 'behavioral', t: "Tell me about a disagreement you had with a teammate or colleague. How did you resolve it?", topics: ['conflict', 'communication', 'resolution'] },
  { tier: 2, category: 'behavioral', t: "Describe a time you had to juggle several responsibilities at once. How did you prioritize?", topics: ['prioritization', 'time management', 'pressure'] },
  { tier: 2, category: 'behavioral', t: "Tell me about a time you received tough feedback. How did you respond, and what changed?", topics: ['feedback', 'growth', 'coachability'] },
  { tier: 2, category: 'behavioral', t: "Describe a time you had to explain something complicated to someone completely unfamiliar with it.", topics: ['communication', 'clarity', 'empathy'] },
  // Tier 3 — hard
  { tier: 3, category: 'behavioral', t: "Tell me about the most difficult decision you've made with incomplete information. How did you actually decide?", topics: ['decision making', 'ambiguity', 'judgment'] },
  { tier: 3, category: 'behavioral', t: "Describe something you worked on that failed — genuinely failed. What was your part in the failure?", topics: ['failure', 'ownership', 'resilience'] },
  { tier: 3, category: 'behavioral', t: "Tell me about a time you pushed back on someone more senior than you. What happened?", topics: ['pushback', 'courage', 'influence'] },
  { tier: 3, category: 'behavioral', t: "Describe delivering something under constraints you considered unreasonable. How did you handle it?", topics: ['pressure', 'constraints', 'negotiation'] },
  { tier: 3, category: 'behavioral', t: "Tell me about a time you had to say no to a request you genuinely wanted to say yes to.", topics: ['boundaries', 'prioritization', 'communication'] },
  // Tier 4 — expert
  { tier: 4, category: 'behavioral', t: "Tell me about a time your work was openly criticized. What exactly did you do in the next 48 hours?", topics: ['criticism', 'resilience', 'growth'] },
  { tier: 4, category: 'behavioral', t: "Describe a moment you seriously considered quitting something. What kept you in — or made you leave?", topics: ['resilience', 'commitment', 'self awareness'] },
  { tier: 4, category: 'behavioral', t: "What's the biggest professional mistake you've made, and what did it cost? Be specific.", topics: ['mistake', 'accountability', 'ownership'] },
  { tier: 4, category: 'behavioral', t: "Describe a time you had to align people who strongly disagreed with each other — and with you.", topics: ['leadership', 'alignment', 'influence'] },
  { tier: 4, category: 'behavioral', t: "Tell me about a promise you made that you realized you couldn't keep. How did you handle it?", topics: ['integrity', 'communication', 'accountability'] },
];

// ---------- Follow-up template banks ----------
// {topic} is replaced with a keyword extracted from the user's answer.

export const FOLLOWUP_TEMPLATES = {
  deep: [
    "You mentioned {topic}. Walk me through exactly what you did there.",
    "Let's dig into {topic} for a second — what was your specific contribution?",
    "Tell me more about {topic}. What was the hardest part of that?",
    "I'm interested in {topic}. What made that approach the right call?",
  ],
  impact: [
    "What was the measurable outcome of that?",
    "How did you know whether it actually worked? Any numbers?",
    "What changed as a result of what you did — give me something concrete.",
  ],
  lesson: [
    "Looking back at that, what would you do differently now?",
    "What did that experience teach you that you still use today?",
    "If you faced the exact same situation again tomorrow, what would you keep and what would you drop?",
  ],
  challenge: [
    "Why {topic} specifically, rather than any alternative?",
    "Hmm. How did you handle the part of {topic} that didn't go well?",
    "Convince me about {topic} — why was that the right decision?",
  ],
  role: [
    "To be clear — how much of that was personally you, versus the rest of the team?",
    "What exactly did you do, hands-on, in that work?",
  ],
  weakChallenge: [
    "I'll be direct — that answer stayed high-level. Give me one concrete situation, with real details: what happened, what you did, what resulted.",
    "That was fairly general. One specific example, please — actual events, actual actions.",
    "I need specifics. One concrete situation: what happened, what you personally did, and the result.",
  ],
  weakGentle: [
    "That's okay — take another moment. Could you give me one specific example to go with that?",
    "No problem at all. Maybe walk me through one real example, step by step?",
    "Take your time. A single concrete story would be perfect here.",
  ],
  clarify: [
    "Sorry to interrupt — keep going after this. Quick clarification: how much of that work was yours personally?",
    "Let me jump in for one second — what exactly was your role in that? Then carry on.",
    "Quick clarification, then please continue: when did this happen, and what was the outcome?",
  ],
};

export const HINTS = [
  "Take your time. A simple structure works well: the situation, what you personally did, and how it turned out.",
  "No rush at all. Just think of one specific example — a project, a class, a moment at work.",
  "You're doing fine. Start with what the situation was, then tell me your part in it.",
];

export const LEADINS = {
  easy: ["Alright, next one.", "Okay, here's a nice one.", "Let's try this.", "Next up.", "How about this one."],
  medium: ["Next question.", "Alright.", "Moving on.", "Here's the next one.", "Let's continue."],
  hard: ["Next.", "Let's move on.", "Here's one you'll need to think about.", "Next question — and be specific.", "Moving on."],
  expert: ["Next.", "Let's continue.", "Here's what I want to know.", "Now this.", "Next question."],
};

export const FALLBACK_TRANSITIONS = {
  easy: "No problem — let's set that one aside.",
  medium: "Okay, understood. Moving on.",
  hard: "Noted. Moving on.",
  expert: "Noted.",
};
