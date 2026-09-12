# 🎤 Interview Simulator

**Practice. Perform. Improve.**

A realistic, voice-driven AI mock-interview web app. Pick a career and a difficulty, face an
adaptive interviewer who listens to your answers, asks natural follow-ups based on what you
actually said, and scores you like a real hiring panel would.

Everything runs **locally in your browser** — no accounts, no servers, no API keys.

## ✨ Features

- **14 careers** (Technology, Business, Other) — each with its own behavioral, technical and
  situational question bank, expected skills, and scoring weights. Adding a new job is a single
  object in `js/data/jobs.js`.
- **4 difficulty levels** that change *everything* — the interviewer's persona, speaking rate and
  pitch, time per answer, question pools, follow-up frequency, hints, interruptions, and whether
  weak answers get challenged:

  | | Interviewer | Time/answer | Voice | Behavior |
  |---|---|---|---|---|
  | **Easy — Practice** | Sarah, warm & patient | 60–90s | slow, friendly | hints, gentle prompts |
  | **Medium — Standard** | David, professional | 45–60s | neutral | occasional follow-ups |
  | **Hard — Challenging** | Rachel, serious | 30–45s | faster, firmer | interrupts for clarification, challenges vague answers |
  | **Expert — Real Interview** | Marcus, panel lead | 20–30s | fast, authoritative | relentless follow-ups, curveball questions, no hints |

- **Adaptive engine** — questions are drawn from tiered pools, and follow-ups are generated from
  *your* answer: it extracts the salient topic ("You mentioned **deploy** — walk me through what
  you did there"), probes for measurable impact, checks how much was personally you, and pushes
  back when answers are too short or too vague.
- **Voice interview** — the interviewer speaks (Web Speech synthesis, speed/pitch tuned per
  difficulty), you answer out loud (speech recognition) with a live transcript, or type answers
  as a fallback. Repeat-question, hint, mute, and skip controls included.
- **Answer timer** — visible countdown ring that adapts to difficulty, ticks the final five
  seconds, and auto-submits when time expires. Long silences also wrap the answer, just like a
  real interviewer moving on.
- **Scoring & feedback** — every answer is scored on clarity, specificity, relevance, STAR
  structure and confidence; the final report shows an overall grade (Strong Hire → Needs
  Preparation), dimension bars, role signals you hit, per-question feedback, nested follow-ups,
  and a downloadable transcript.
- **History** — past interviews persist in `localStorage` and are shown on the home screen;
  click any entry to review its full evaluation.

## 🚀 Run it

Any static file server works:

```bash
cd interview-simulator
python3 -m http.server 3000
# open http://localhost:3000
```

> **Voice input requires Chrome or Edge** (Web Speech API) served over `http://localhost` or
> HTTPS. Firefox/Safari users can still run interviews with typed answers. Headphones are
> recommended so the interviewer's voice isn't picked up by your mic.

## 🗂 Structure

```
interview-simulator/
├── index.html              # all four screens (home / preflight / interview / results)
├── css/styles.css          # design system
└── js/
    ├── app.js              # UI controller: flow, timer, watchdogs, screens
    ├── history.js          # localStorage persistence
    ├── data/
    │   ├── jobs.js         # 14 job profiles: skills, weights, tiered question banks
    │   └── shared.js       # difficulties, personas, shared banks, follow-up templates
    ├── engine/
    │   ├── engine.js       # InterviewEngine: planning, adaptive follow-ups, results
    │   └── analysis.js     # answer analysis: STAR detection, scoring dimensions
    └── voice/
        ├── tts.js          # interviewer speech (rate/pitch per difficulty)
        ├── stt.js          # speech recognition with auto-restart
        └── cues.js         # WebAudio sound cues
```

## ➕ Adding a job

Append an object to `JOBS` in `js/data/jobs.js`:

```js
{
  id: 'ux-designer',
  title: 'UX Designer',
  category: 'Other',            // Technology | Business | Other
  emoji: '🖌️',
  blurb: 'Research, wireframes, usability testing.',
  skills: [{ name: 'User research', keywords: ['interview', 'persona', 'usability'] }, /* … */],
  weights: { clarity: 0.2, specificity: 0.24, relevance: 0.24, structure: 0.16, confidence: 0.16 },
  behavioral:  [{ tier: 1, t: '…', topics: ['…'] }, /* tiers 1–4 */],
  technical:   [{ tier: 1, t: '…', topics: ['…'] }, /* 2× each: tier 1, 2, 3 */],
  situational: [{ tier: 2, t: '…', topics: ['…'] }, /* tiers 2–3 */],
}
```

Nothing else needs to change — the engine picks it up automatically.
