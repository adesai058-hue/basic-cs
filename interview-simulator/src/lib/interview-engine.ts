import {
  Job,
  Difficulty,
  InterviewerPersonality,
  VoiceType,
  InterviewMode,
  Question,
  InterviewAnswer,
  InterviewSession,
  InterviewScore,
  DIFFICULTY_CONFIG,
  PERSONALITY_CONFIGS,
  STARAnalysis,
} from '@/types';
import { getQuestionsForJob, getFollowUp } from '@/data/questions';

// Generate unique session ID
const generateId = (): string => {
  return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Create a new interview session
export const createInterviewSession = (
  job: Job,
  difficulty: Difficulty,
  mode: InterviewMode,
  personality: InterviewerPersonality,
  voice: VoiceType
): InterviewSession => {
  return {
    id: generateId(),
    job,
    difficulty,
    mode,
    interviewerPersonality: personality,
    voiceType: voice,
    startedAt: Date.now(),
    answers: [],
    currentQuestionIndex: 0,
    isActive: true,
  };
};

// Get interview greeting based on personality and difficulty
export const getInterviewGreeting = (
  job: Job,
  difficulty: Difficulty,
  personality: InterviewerPersonality
): string => {
  const config = DIFFICULTY_CONFIG[difficulty];
  const personalityConfig = PERSONALITY_CONFIGS[personality];
  
  const greetings: Record<Difficulty, string[]> = {
    beginner: [
      `Welcome! I'm so excited to help you practice for your ${job.title} interview. Don't worry, this is a safe space to learn and grow. Let's start with something easy.`,
      `Hi there! Great to meet you. We're going to have a friendly conversation about your ${job.title} skills. Just be yourself and we'll work through this together!`,
      `Hello! Welcome to your ${job.title} interview practice. I'm here to support you and help you feel confident. Shall we begin?`,
    ],
    intermediate: [
      `Welcome. Today we'll be discussing your background and experience as it relates to the ${job.title} position. I'll ask you a series of questions - please answer as thoroughly as you can.`,
      `Hello. This is a professional interview for the ${job.title} role. I'll be asking about your experience and qualifications. Let's begin.`,
      `Welcome. We'll conduct a professional interview covering your ${job.title} experience. Please provide specific examples in your responses.`,
    ],
    advanced: [
      `Welcome. We're conducting a rigorous interview for the ${job.title} position. I expect detailed, specific answers with concrete examples. Let's begin.`,
      `Hello. This is an advanced interview for ${job.title}. I'll be asking challenging questions and may ask follow-ups. Provide thorough responses.`,
      `Welcome. I have high standards for this ${job.title} interview. I'll probe your answers deeply. Show me your best work.`,
    ],
    expert: [
      `Welcome. This is a highly selective interview for ${job.title}. I will challenge every answer. Vague responses will not suffice. impress me.`,
      `Hello. I'm looking for exceptional candidates for the ${job.title} position. Your answers must demonstrate real expertise and measurable results. Begin.`,
      `Welcome to your expert-level ${job.title} interview. I will push you on every point. Only specific, evidence-based answers are acceptable. Let's start.`,
    ],
  };

  const difficultyGreetings = greetings[difficulty];
  return difficultyGreetings[Math.floor(Math.random() * difficultyGreetings.length)];
};

// Get opening question based on job and difficulty
export const getOpeningQuestion = (
  job: Job,
  difficulty: Difficulty
): string => {
  const questions: Record<string, string[]> = {
    default: [
      'Tell me about yourself and your experience relevant to this position.',
      'Walk me through your background and how it relates to this role.',
      'Give me an overview of your professional experience.',
    ],
    'software-engineer': [
      'Tell me about your experience as a software engineer and the projects you\'re most proud of.',
      'Describe a technical challenge you\'ve overcome in your software development career.',
      'Walk me through a project where you had to learn new technologies quickly.',
    ],
    'frontend-developer': [
      'Tell me about your experience building user interfaces and what frameworks you\'ve worked with.',
      'Describe a time you improved the user experience of an application.',
      'Walk me through your experience with responsive design and modern JavaScript frameworks.',
    ],
    'data-scientist': [
      'Tell me about your experience with data analysis and machine learning.',
      'Describe a data science project where your analysis led to meaningful insights.',
      'Walk me through your approach to building and validating predictive models.',
    ],
  };

  const jobQuestions = questions[job.id] || questions.default;
  return jobQuestions[Math.floor(Math.random() * jobQuestions.length)];
};

// Get closing statement
export const getClosingStatement = (
  difficulty: Difficulty,
  personality: InterviewerPersonality,
  wasSuccessful: boolean
): string => {
  if (difficulty === 'beginner') {
    return "Thank you for completing this interview practice. You did a great job! Take some time to review your feedback and practice again. Good luck with your real interview!";
  }
  
  if (difficulty === 'intermediate') {
    return "Thank you for your time today. We've covered the key aspects of your background. You'll receive your feedback shortly. Do you have any questions for me?";
  }
  
  if (difficulty === 'advanced') {
    return "Thank you for this interview. I've gotten a good sense of your qualifications. You'll hear back from us regarding the next steps. Do you have any questions?";
  }
  
  // Expert
  return "That concludes our interview. Your performance has been noted. We'll be in touch regarding our decision. Do you have any final questions?";
};

// Analyze answer quality
export const analyzeAnswerQuality = (
  answer: string,
  questionType: string,
  difficulty: Difficulty
): {
  score: { communication: number; confidence: number; relevance: number; technicalKnowledge: number; problemSolving: number; conciseness: number };
  strengths: string[];
  weaknesses: string[];
} => {
  const score = { communication: 0, confidence: 0, relevance: 0, technicalKnowledge: 0, problemSolving: 0, conciseness: 0 };
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  const wordCount = answer.split(/\s+/).filter(w => w.length > 0).length;
  const hasSpecificDetails = /\d+|percentage|percent|increased|decreased|improved|achieved|managed|led|developed|designed|implemented/i.test(answer);
  const hasTechnicalTerms = answer.length > 100 && (hasSpecificDetails || questionType === 'technical');
  const hasSTAR = /situation|task|action|result|problem|solution|outcome|challenge/i.test(answer);
  const isTooShort = wordCount < 30;
  const isTooLong = wordCount > 300;
  const hasFirstPerson = /\bI\b|\bmy\b|\bme\b/i.test(answer);
  const isVague = /\bthing|stuff|very|really|good|great|nice\b/gi.test(answer);
  const vagueCount = (answer.match(/\bthing|stuff|very|really|good|great|nice\b/gi) || []).length;
  const hasWeaselWords = /\bmaybe|perhaps|might|could|would|should|probably|possibly\b/gi.test(answer);
  const weaselCount = (answer.match(/\bmaybe|perhaps|might|could|would|should|probably|possibly\b/gi) || []).length;

  // Communication (0-100)
  if (isTooShort) {
    score.communication = 40;
    weaknesses.push('Answer was too brief - try to provide more detail');
  } else if (wordCount > 50) {
    score.communication = Math.min(95, 70 + (wordCount / 10));
    strengths.push('Provided a thorough response');
  } else {
    score.communication = 70;
  }

  // Confidence (0-100) - affected by weasel words and vague language
  let confidenceBase = 70;
  if (hasWeaselWords) {
    confidenceBase -= Math.min(20, weaselCount * 5);
    weaknesses.push('Some answers contained hedging language that reduced confidence');
  }
  if (hasFirstPerson) confidenceBase += 10;
  if (isVague) confidenceBase -= Math.min(15, vagueCount * 3);
  score.confidence = Math.max(30, Math.min(100, confidenceBase));

  // Relevance (0-100)
  if (wordCount > 30 && hasSpecificDetails) {
    score.relevance = 85;
    strengths.push('Used specific examples and quantifiable results');
  } else if (wordCount > 20) {
    score.relevance = 70;
  } else {
    score.relevance = 50;
    weaknesses.push('Answer could have been more directly related to the question');
  }

  // Technical Knowledge (0-100) - only for technical questions
  if (questionType === 'technical') {
    if (hasTechnicalTerms) {
      score.technicalKnowledge = 80;
      strengths.push('Demonstrated technical depth');
    } else {
      score.technicalKnowledge = 55;
      weaknesses.push('Could have provided more technical details');
    }
  } else {
    score.technicalKnowledge = 75; // Neutral score for non-technical
  }

  // Problem Solving (0-100)
  if (questionType === 'behavioral' || questionType === 'situational') {
    if (hasSTAR) {
      score.problemSolving = 85;
      strengths.push('Used a structured approach to describe the situation');
    } else {
      score.problemSolving = 65;
      weaknesses.push('Consider using the STAR framework for behavioral questions');
    }
  } else {
    score.problemSolving = 70;
  }

  // Conciseness (0-100)
  if (isTooLong) {
    score.conciseness = 50;
    weaknesses.push('Answer was quite long - try to be more concise');
  } else if (wordCount > 50 && wordCount < 150) {
    score.conciseness = 85;
  } else {
    score.conciseness = 75;
  }

  // Difficulty adjustments
  if (difficulty === 'expert' || difficulty === 'advanced') {
    // Stricter scoring for higher difficulty
    Object.keys(score).forEach(key => {
      score[key as keyof typeof score] = Math.max(0, score[key as keyof typeof score] - 5);
    });
    
    // Penalize lack of specifics more
    if (!hasSpecificDetails && wordCount > 50) {
      score.relevance -= 15;
      weaknesses.push('Lacked measurable results or specific details');
    }
  }

  return { score, strengths, weaknesses };
};

// Analyze STAR framework usage
export const analyzeSTAR = (answer: string): STARAnalysis => {
  const lowercaseAnswer = answer.toLowerCase();
  
  // Situation
  let situation = 50;
  if (/situation|context|background|when|i was|i was working|at the time|company|boss|team|project/i.test(lowercaseAnswer)) {
    situation += 25;
  }
  if (/before|during|after|first|then|next/i.test(lowercaseAnswer)) {
    situation += 15;
  }

  // Task
  let task = 50;
  if (/responsible|my job|my role|needed|had to|had to|goal|objective|challenge|problem/i.test(lowercaseAnswer)) {
    task += 25;
  }
  if (/assigned|told|asked|given/i.test(lowercaseAnswer)) {
    task += 10;
  }

  // Action
  let action = 50;
  if (/i implemented|i created|i developed|i designed|i built|i fixed|i resolved|i improved|i led|i managed|i coordinated|i communicated|i analyzed/i.test(lowercaseAnswer)) {
    action += 30;
  }
  if (/we|team|the team/i.test(lowercaseAnswer)) {
    action += 10; // But note this in feedback
  }

  // Result
  let result = 50;
  if (/\d+%|\d+x|\$\d+|\d+ (percent|people|hours|days|weeks|months|years)|increased|decreased|improved|achieved|reduced|saved|generated|completed|successfully/i.test(lowercaseAnswer)) {
    result += 35;
  }
  if (/learned|discovered|realized|conclusion|overall|as a result|therefore/i.test(lowercaseAnswer)) {
    result += 15;
  }
  if (!/\d+|percent|increased|decreased|improved|achieved|reduced|saved|generated/i.test(lowercaseAnswer)) {
    result -= 20;
  }

  return {
    situation: Math.min(100, situation),
    task: Math.min(100, task),
    action: Math.min(100, action),
    result: Math.min(100, result),
  };
};

// Calculate overall interview score
export const calculateInterviewScore = (
  answers: InterviewAnswer[],
  difficulty: Difficulty
): InterviewScore => {
  if (answers.length === 0) {
    return {
      overall: 0,
      communication: 0,
      confidence: 0,
      relevance: 0,
      technicalKnowledge: 0,
      problemSolving: 0,
      conciseness: 0,
    };
  }

  const allScores = answers.map(a => {
    // We need to get the question type - for now, estimate from answer
    const questionType = a.wasFollowUp ? 'follow-up' : 'behavioral';
    return analyzeAnswerQuality(a.answer, questionType, difficulty);
  });

  // Calculate category averages
  const avgScore = (key: keyof ReturnType<typeof analyzeAnswerQuality>['score']): number => {
    const values = allScores.map(s => s.score[key]);
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  };

  const communication = avgScore('communication');
  const confidence = avgScore('confidence');
  const relevance = avgScore('relevance');
  const technicalKnowledge = avgScore('technicalKnowledge');
  const problemSolving = avgScore('problemSolving');
  const conciseness = avgScore('conciseness');

  // Calculate overall
  const weights = {
    communication: 0.2,
    confidence: 0.15,
    relevance: 0.2,
    technicalKnowledge: 0.15,
    problemSolving: 0.15,
    conciseness: 0.15,
  };

  const overall = Math.round(
    communication * weights.communication +
    confidence * weights.confidence +
    relevance * weights.relevance +
    technicalKnowledge * weights.technicalKnowledge +
    problemSolving * weights.problemSolving +
    conciseness * weights.conciseness
  );

  // Calculate STAR for behavioral questions
  const behavioralAnswers = answers.filter(a => 
    a.question.toLowerCase().includes('time when') ||
    a.question.toLowerCase().includes('describe a time') ||
    a.question.toLowerCase().includes('tell me about')
  );

  let starAnalysis: STARAnalysis | undefined;
  if (behavioralAnswers.length > 0) {
    const starScores = behavioralAnswers.map(a => analyzeSTAR(a.answer));
    starAnalysis = {
      situation: Math.round(starScores.reduce((a, b) => a + b.situation, 0) / starScores.length),
      task: Math.round(starScores.reduce((a, b) => a + b.task, 0) / starScores.length),
      action: Math.round(starScores.reduce((a, b) => a + b.action, 0) / starScores.length),
      result: Math.round(starScores.reduce((a, b) => a + b.result, 0) / starScores.length),
    };
  }

  return {
    overall,
    communication,
    confidence,
    relevance,
    technicalKnowledge,
    problemSolving,
    conciseness,
    starAnalysis,
  };
};

// Get interviewer response based on previous answer
export const getInterviewerResponse = (
  previousAnswer: string,
  question: Question,
  difficulty: Difficulty,
  personality: InterviewerPersonality
): {
  shouldAskFollowUp: boolean;
  followUpQuestion?: string;
  nextMainQuestion?: string;
  response: string;
} => {
  const config = DIFFICULTY_CONFIG[difficulty];
  const personalityConfig = PERSONALITY_CONFIGS[personality];
  const analysis = analyzeAnswerQuality(previousAnswer, question.type, difficulty);
  
  const avgScore = Object.values(analysis.score).reduce((a, b) => a + b, 0) / 6;
  
  // Generate appropriate response
  let response = '';
  let shouldAskFollowUp = false;
  let followUpQuestion: string | undefined;

  // Response based on answer quality and personality
  if (avgScore >= 80) {
    // Strong answer
    if (personality === 'friendly') {
      response = "That's excellent! You gave a very thorough and well-structured response.";
    } else if (personality === 'professional') {
      response = "Good answer. You've provided good detail and structure.";
    } else if (personality === 'serious') {
      response = "Acceptable. You provided adequate information.";
    } else if (personality === 'challenging') {
      response = "That's a reasonable start. Let me dig a bit deeper.";
      shouldAskFollowUp = Math.random() < 0.8;
    } else {
      response = "Fine. That demonstrates some competence. Moving forward.";
      shouldAskFollowUp = Math.random() < 0.6;
    }
  } else if (avgScore >= 60) {
    // Moderate answer
    if (personality === 'friendly') {
      response = "That's a good start! Could you expand on that a bit more?";
      shouldAskFollowUp = Math.random() < 0.5;
    } else if (personality === 'professional') {
      response = "I see. Could you provide more specific examples?";
      shouldAskFollowUp = Math.random() < 0.6;
    } else if (personality === 'serious') {
      response = "That's somewhat vague. Give me a specific example.";
      shouldAskFollowUp = true;
    } else if (personality === 'challenging') {
      response = "That's not very specific. What exactly did you do?";
      shouldAskFollowUp = true;
    } else {
      response = "You're being vague. Be more concrete.";
      shouldAskFollowUp = true;
    }
    
    if (shouldAskFollowUp) {
      followUpQuestion = question.followUps[0] || "Can you give me a specific example of that?";
    }
  } else {
    // Weak answer
    if (personality === 'friendly') {
      response = "I appreciate you sharing that. Let me ask a follow-up to understand better.";
      shouldAskFollowUp = true;
      followUpQuestion = "Could you tell me more about the specific actions you took?";
    } else if (personality === 'professional') {
      response = "I'd like to hear more about the specifics.";
      shouldAskFollowUp = true;
      followUpQuestion = "What specifically did you do in that situation?";
    } else if (personality === 'serious') {
      response = "That doesn't give me enough information. Let's try again.";
      shouldAskFollowUp = true;
      followUpQuestion = "Be specific. What was your exact role and contribution?";
    } else if (personality === 'challenging') {
      response = "That answer lacks substance. What measurable impact did you have?";
      shouldAskFollowUp = true;
      followUpQuestion = "Give me specific numbers, not vague descriptions.";
    } else {
      response = "That's insufficient. You need to provide concrete details.";
      shouldAskFollowUp = true;
      followUpQuestion = "Walk me through exactly what you did, step by step.";
    }
  }

  return {
    shouldAskFollowUp,
    followUpQuestion,
    response,
  };
};

// Get interview tip based on performance
export const getInterviewTip = (score: number, category: string): string => {
  const tips: Record<string, string[]> = {
    communication: [
      'Practice speaking clearly and at a moderate pace.',
      'Structure your answers with clear beginnings, middles, and ends.',
      'Use transitions to make your points flow naturally.',
    ],
    confidence: [
      'Avoid hedging phrases like "maybe" or "I think."',
      'Speak with conviction about your accomplishments.',
      'If you\'re unsure about something, acknowledge it confidently.',
    ],
    relevance: [
      'Always connect your examples back to the job requirements.',
      'Provide specific metrics and outcomes.',
      'Focus on what\'s most important to the interviewer.',
    ],
    technicalKnowledge: [
      'Be precise with technical terminology.',
      'When unsure, explain your thought process.',
      'Know the fundamentals deeply before claiming expertise.',
    ],
    problemSolving: [
      'Use the STAR method for behavioral questions.',
      'Show your problem-solving process, not just the outcome.',
      'Explain alternatives you considered.',
    ],
    conciseness: [
      'Aim for 1-2 minutes per answer.',
      'Stay focused on the key points.',
      'Avoid rambling or repeating yourself.',
    ],
  };

  const categoryTips = tips[category] || tips.communication;
  return categoryTips[Math.floor(Math.random() * categoryTips.length)];
};

// Speech synthesis configuration
export const getVoiceConfig = (voiceType: VoiceType): { pitch: number; rate: number; volume: number } => {
  const configs: Record<VoiceType, { pitch: number; rate: number; volume: number }> = {
    'professional-male': { pitch: 0.9, rate: 0.95, volume: 1 },
    'professional-female': { pitch: 1.2, rate: 0.95, volume: 1 },
    friendly: { pitch: 1.1, rate: 1, volume: 1 },
    executive: { pitch: 0.85, rate: 0.9, volume: 1 },
    energetic: { pitch: 1.15, rate: 1.1, volume: 1 },
    calm: { pitch: 1.05, rate: 0.85, volume: 1 },
  };
  return configs[voiceType];
};
