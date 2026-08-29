// Core types for the Interview Simulator

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type InterviewMode = 'standard' | 'behavioral' | 'technical' | 'rapid-fire' | 'stress' | 'custom';

export type InterviewerPersonality = 'friendly' | 'professional' | 'serious' | 'challenging' | 'intimidating';

export type VoiceType = 'professional-male' | 'professional-female' | 'friendly' | 'executive' | 'energetic' | 'calm';

export type JobCategory = 'technology' | 'business' | 'healthcare' | 'engineering' | 'other';

export interface Job {
  id: string;
  title: string;
  category: JobCategory;
  description: string;
  keywords: string[];
}

export interface Question {
  id: string;
  type: 'introduction' | 'behavioral' | 'technical' | 'situational' | 'job-specific' | 'pressure';
  question: string;
  followUps: string[];
  difficulty: Difficulty[];
  forJobs: string[];
  starFramework?: boolean;
}

export interface InterviewAnswer {
  questionId: string;
  question: string;
  answer: string;
  timestamp: number;
  timeSpent: number;
  wasFollowUp: boolean;
}

export interface InterviewSession {
  id: string;
  job: Job;
  difficulty: Difficulty;
  mode: InterviewMode;
  interviewerPersonality: InterviewerPersonality;
  voiceType: VoiceType;
  startedAt: number;
  endedAt?: number;
  answers: InterviewAnswer[];
  currentQuestionIndex: number;
  isActive: boolean;
  score?: InterviewScore;
}

export interface InterviewScore {
  overall: number;
  communication: number;
  confidence: number;
  relevance: number;
  technicalKnowledge: number;
  problemSolving: number;
  conciseness: number;
  starAnalysis?: STARAnalysis;
}

export interface STARAnalysis {
  situation: number;
  task: number;
  action: number;
  result: number;
}

export interface PerformanceRecord {
  id: string;
  date: number;
  job: string;
  difficulty: Difficulty;
  mode: InterviewMode;
  score: number;
  duration: number;
  transcript: InterviewAnswer[];
}

export interface FeedbackItem {
  category: string;
  score: number;
  maxScore: number;
  positives: string[];
  improvements: string[];
}

export interface InterviewerResponse {
  message: string;
  followUp?: string;
  shouldContinue: boolean;
  questionType?: string;
  difficultyAdjustment?: number;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, {
  duration: number;
  questionCount: number;
  color: string;
  label: string;
  description: string;
  encouragement: number;
  followUpFrequency: number;
  technicalDepth: number;
  pressure: number;
}> = {
  beginner: {
    duration: 5 * 60,
    questionCount: 5,
    color: 'green',
    label: 'Beginner',
    description: 'Friendly and encouraging - perfect for practice',
    encouragement: 0.8,
    followUpFrequency: 0.3,
    technicalDepth: 0.3,
    pressure: 0.2,
  },
  intermediate: {
    duration: 10 * 60,
    questionCount: 8,
    color: 'blue',
    label: 'Intermediate',
    description: 'Professional interview with follow-ups',
    encouragement: 0.4,
    followUpFrequency: 0.5,
    technicalDepth: 0.5,
    pressure: 0.4,
  },
  advanced: {
    duration: 15 * 60,
    questionCount: 12,
    color: 'orange',
    label: 'Advanced',
    description: 'Challenging with analytical questions',
    encouragement: 0.2,
    followUpFrequency: 0.7,
    technicalDepth: 0.7,
    pressure: 0.6,
  },
  expert: {
    duration: 20 * 60,
    questionCount: 15,
    color: 'red',
    label: 'Expert',
    description: 'Highly selective - maximum pressure',
    encouragement: 0.1,
    followUpFrequency: 0.9,
    technicalDepth: 0.9,
    pressure: 0.9,
  },
};

export const VOICE_CONFIGS: Record<VoiceType, {
  name: string;
  description: string;
  pitch: number;
  rate: number;
  icon: string;
}> = {
  'professional-male': {
    name: 'Professional Male',
    description: 'Deep, calm, confident voice',
    pitch: 0.9,
    rate: 0.95,
    icon: '👨‍💼',
  },
  'professional-female': {
    name: 'Professional Female',
    description: 'Clear, polished, confident voice',
    pitch: 1.2,
    rate: 0.95,
    icon: '👩‍💼',
  },
  friendly: {
    name: 'Friendly',
    description: 'Warm and approachable tone',
    pitch: 1.1,
    rate: 1,
    icon: '😊',
  },
  executive: {
    name: 'Executive',
    description: 'Deep, authoritative, serious',
    pitch: 0.85,
    rate: 0.9,
    icon: '🎯',
  },
  energetic: {
    name: 'Energetic',
    description: 'Fast-paced and enthusiastic',
    pitch: 1.15,
    rate: 1.1,
    icon: '⚡',
  },
  calm: {
    name: 'Calm',
    description: 'Slow, relaxed, reassuring',
    pitch: 1.05,
    rate: 0.85,
    icon: '🧘',
  },
};

export const PERSONALITY_CONFIGS: Record<InterviewerPersonality, {
  name: string;
  description: string;
  emoji: string;
  baseEncouragement: number;
  formality: number;
  pressure: number;
}> = {
  friendly: {
    name: 'Friendly',
    description: 'Encouraging, patient, and positive',
    emoji: '😊',
    baseEncouragement: 0.8,
    formality: 0.3,
    pressure: 0.2,
  },
  professional: {
    name: 'Professional',
    description: 'Neutral, formal, and realistic',
    emoji: '🧑‍💼',
    baseEncouragement: 0.5,
    formality: 0.8,
    pressure: 0.4,
  },
  serious: {
    name: 'Serious',
    description: 'Direct, analytical, minimal small talk',
    emoji: '🎯',
    baseEncouragement: 0.3,
    formality: 0.9,
    pressure: 0.6,
  },
  challenging: {
    name: 'Challenging',
    description: 'Pushes back on weak answers, tests confidence',
    emoji: '💪',
    baseEncouragement: 0.2,
    formality: 0.85,
    pressure: 0.75,
  },
  intimidating: {
    name: 'Intimidating',
    description: 'Very serious, difficult follow-ups, realistic pressure',
    emoji: '🔥',
    baseEncouragement: 0.1,
    formality: 0.95,
    pressure: 0.9,
  },
};
