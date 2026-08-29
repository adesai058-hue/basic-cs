# AI Interview Simulator

A comprehensive, polished AI-powered interview practice application built with Next.js, TypeScript, and Tailwind CSS.

## Features

### Core Functionality
- **Job Selection**: 35+ careers across 5 categories (Technology, Business, Healthcare, Engineering, Other)
- **Difficulty Levels**: 4 levels - Beginner (5 min), Intermediate (10 min), Advanced (15 min), Expert (20 min)
- **Interview Modes**: Standard, Behavioral, Technical, Rapid Fire, Stress, and Custom
- **Interviewer Personalities**: Friendly, Professional, Serious, Challenging, Intimidating
- **Voice Options**: 6 voice types using Web Speech API synthesis

### Adaptive AI Interviewing
- Follow-up questions based on user responses
- Difficulty-adjusted question complexity
- Detection of vague or weak answers
- Pressure questions at higher difficulty levels
- Job-specific technical questions

### Scoring & Feedback
- 6-category scoring: Communication, Confidence, Relevance, Technical Knowledge, Problem Solving, Conciseness
- STAR framework analysis for behavioral questions
- Detailed strengths and improvement suggestions
- Performance history tracking

### User Experience
- Modern dark theme UI with glassmorphism effects
- Smooth animations and transitions
- Voice input with speech recognition
- Real-time timer with visual feedback
- Interview transcript view
- Performance dashboard with graphs

## Getting Started

1. Navigate to the project directory:
```bash
cd interview-simulator
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Speech**: Web Speech API (synthesis & recognition)
- **State Management**: React Context + useReducer
- **Storage**: localStorage for persistence

## Project Structure

```
interview-simulator/
├── src/
│   ├── app/                 # Next.js app router pages
│   ├── components/          # React components
│   │   ├── SetupScreen.tsx
│   │   ├── InterviewScreen.tsx
│   │   ├── ResultsScreen.tsx
│   │   ├── TranscriptScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   └── Header.tsx
│   ├── context/             # React context for state management
│   ├── data/                # Job and question data
│   ├── lib/                 # Utility functions
│   │   ├── interview-engine.ts
│   │   ├── speech.ts
│   │   └── storage.ts
│   └── types/               # TypeScript type definitions
└── package.json
```

## License

MIT
