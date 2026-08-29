'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import {
  Job,
  Difficulty,
  InterviewMode,
  InterviewerPersonality,
  VoiceType,
  InterviewSession,
  InterviewAnswer,
  Question,
  InterviewScore,
  DIFFICULTY_CONFIG,
} from '@/types';
import {
  createInterviewSession,
  getInterviewGreeting,
  getOpeningQuestion,
  getClosingStatement,
  calculateInterviewScore,
  getInterviewerResponse,
  getVoiceConfig,
} from '@/lib/interview-engine';
import { speak, stopSpeaking, startRecognition, stopRecognition, initSpeech, isRecognitionSupported, isSpeaking } from '@/lib/speech';
import { savePerformanceRecord } from '@/lib/storage';
import { getQuestionsForJob } from '@/data/questions';

interface InterviewState {
  // Configuration
  selectedJob: Job | null;
  selectedDifficulty: Difficulty;
  selectedMode: InterviewMode;
  selectedPersonality: InterviewerPersonality;
  selectedVoice: VoiceType;
  
  // Session
  session: InterviewSession | null;
  questions: Question[];
  currentQuestion: Question | null;
  currentQuestionIndex: number;
  isAskingQuestion: boolean;
  
  // Answering
  currentAnswer: string;
  isRecording: boolean;
  isSpeaking: boolean;
  interviewMessages: Array<{
    id: string;
    type: 'interviewer' | 'candidate';
    content: string;
    timestamp: number;
  }>;
  
  // Timer
  timeRemaining: number;
  questionTimeRemaining: number;
  questionTimeLimit: number;
  
  // Results
  isComplete: boolean;
  score: InterviewScore | null;
  feedback: {
    strengths: string[];
    improvements: string[];
    tips: string[];
  };
  
  // UI
  view: 'setup' | 'interview' | 'results' | 'dashboard' | 'transcript';
}

type InterviewAction =
  | { type: 'SET_JOB'; payload: Job }
  | { type: 'SET_DIFFICULTY'; payload: Difficulty }
  | { type: 'SET_MODE'; payload: InterviewMode }
  | { type: 'SET_PERSONALITY'; payload: InterviewerPersonality }
  | { type: 'SET_VOICE'; payload: VoiceType }
  | { type: 'START_INTERVIEW' }
  | { type: 'SET_ASKING_QUESTION'; payload: boolean }
  | { type: 'SET_CURRENT_QUESTION'; payload: { question: Question; index: number } }
  | { type: 'SET_CURRENT_ANSWER'; payload: string }
  | { type: 'SET_RECORDING'; payload: boolean }
  | { type: 'SET_SPEAKING'; payload: boolean }
  | { type: 'ADD_MESSAGE'; payload: { type: 'interviewer' | 'candidate'; content: string } }
  | { type: 'UPDATE_TIME'; payload: { main?: number; question?: number } }
  | { type: 'END_INTERVIEW' }
  | { type: 'SET_VIEW'; payload: 'setup' | 'interview' | 'results' | 'dashboard' | 'transcript' }
  | { type: 'RESET' };

const initialState: InterviewState = {
  selectedJob: null,
  selectedDifficulty: 'intermediate',
  selectedMode: 'standard',
  selectedPersonality: 'professional',
  selectedVoice: 'professional-male',
  session: null,
  questions: [],
  currentQuestion: null,
  currentQuestionIndex: 0,
  isAskingQuestion: false,
  currentAnswer: '',
  isRecording: false,
  isSpeaking: false,
  interviewMessages: [],
  timeRemaining: 0,
  questionTimeRemaining: 0,
  questionTimeLimit: 0,
  isComplete: false,
  score: null,
  feedback: {
    strengths: [],
    improvements: [],
    tips: [],
  },
  view: 'setup',
};

function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  switch (action.type) {
    case 'SET_JOB':
      return { ...state, selectedJob: action.payload };
    case 'SET_DIFFICULTY':
      return { ...state, selectedDifficulty: action.payload };
    case 'SET_MODE':
      return { ...state, selectedMode: action.payload };
    case 'SET_PERSONALITY':
      return { ...state, selectedPersonality: action.payload };
    case 'SET_VOICE':
      return { ...state, selectedVoice: action.payload };
    case 'START_INTERVIEW':
      return {
        ...state,
        view: 'interview',
        isAskingQuestion: true,
        currentAnswer: '',
        interviewMessages: [],
      };
    case 'SET_ASKING_QUESTION':
      return { ...state, isAskingQuestion: action.payload };
    case 'SET_CURRENT_QUESTION':
      return {
        ...state,
        currentQuestion: action.payload.question,
        currentQuestionIndex: action.payload.index,
        currentAnswer: '',
        questionTimeRemaining: DIFFICULTY_CONFIG[state.selectedDifficulty].duration / DIFFICULTY_CONFIG[state.selectedDifficulty].questionCount,
      };
    case 'SET_CURRENT_ANSWER':
      return { ...state, currentAnswer: action.payload };
    case 'SET_RECORDING':
      return { ...state, isRecording: action.payload };
    case 'SET_SPEAKING':
      return { ...state, isSpeaking: action.payload };
    case 'ADD_MESSAGE':
      return {
        ...state,
        interviewMessages: [
          ...state.interviewMessages,
          {
            id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: action.payload.type,
            content: action.payload.content,
            timestamp: Date.now(),
          },
        ],
      };
    case 'UPDATE_TIME':
      return {
        ...state,
        timeRemaining: action.payload.main ?? state.timeRemaining,
        questionTimeRemaining: action.payload.question ?? state.questionTimeRemaining,
      };
    case 'END_INTERVIEW':
      return {
        ...state,
        isComplete: true,
        view: 'results',
        isAskingQuestion: false,
        isRecording: false,
      };
    case 'SET_VIEW':
      return { ...state, view: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

interface InterviewContextValue {
  state: InterviewState;
  setJob: (job: Job) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  setMode: (mode: InterviewMode) => void;
  setPersonality: (personality: InterviewerPersonality) => void;
  setVoice: (voice: VoiceType) => void;
  startInterview: () => void;
  submitAnswer: (answer: string) => void;
  toggleRecording: () => void;
  setAnswer: (answer: string) => void;
  goToDashboard: () => void;
  goToResults: () => void;
  goToTranscript: () => void;
  goToSetup: () => void;
  resetInterview: () => void;
}

const InterviewContext = createContext<InterviewContextValue | null>(null);

export function InterviewProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const questionTimerRef = useRef<NodeJS.Timeout | null>(null);
  const stopSpeakingRef = useRef<(() => void) | null>(null);
  const stopRecognitionRef = useRef<(() => void) | null>(null);

  // Initialize speech synthesis
  useEffect(() => {
    initSpeech();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (questionTimerRef.current) clearInterval(questionTimerRef.current);
      stopSpeaking();
      stopRecognition();
    };
  }, []);

  const setJob = useCallback((job: Job) => {
    dispatch({ type: 'SET_JOB', payload: job });
  }, []);

  const setDifficulty = useCallback((difficulty: Difficulty) => {
    dispatch({ type: 'SET_DIFFICULTY', payload: difficulty });
  }, []);

  const setMode = useCallback((mode: InterviewMode) => {
    dispatch({ type: 'SET_MODE', payload: mode });
  }, []);

  const setPersonality = useCallback((personality: InterviewerPersonality) => {
    dispatch({ type: 'SET_PERSONALITY', payload: personality });
  }, []);

  const setVoice = useCallback((voice: VoiceType) => {
    dispatch({ type: 'SET_VOICE', payload: voice });
  }, []);

  const speakText = useCallback((text: string) => {
    if (stopSpeakingRef.current) {
      stopSpeakingRef.current();
    }
    
    const config = getVoiceConfig(state.selectedVoice);
    stopSpeakingRef.current = speak(
      text,
      config,
      () => dispatch({ type: 'SET_SPEAKING', payload: true }),
      () => dispatch({ type: 'SET_SPEAKING', payload: false })
    );
  }, [state.selectedVoice]);

  const askQuestion = useCallback((question: Question, index: number) => {
    dispatch({ type: 'SET_ASKING_QUESTION', payload: true });
    dispatch({ type: 'SET_CURRENT_QUESTION', payload: { question, index } });
    
    // Speak the question
    speakText(question.question);
    
    // After speaking, allow answering
    setTimeout(() => {
      dispatch({ type: 'SET_ASKING_QUESTION', payload: false });
    }, question.question.length * 60); // Approximate speaking time
  }, [speakText]);

  const startInterview = useCallback(() => {
    if (!state.selectedJob) return;

    // Create session
    const session = createInterviewSession(
      state.selectedJob,
      state.selectedDifficulty,
      state.selectedMode,
      state.selectedPersonality,
      state.selectedVoice
    );

    // Get questions
    const config = DIFFICULTY_CONFIG[state.selectedDifficulty];
    const questions = getQuestionsForJob(
      state.selectedJob.id,
      state.selectedDifficulty,
      config.questionCount
    );

    dispatch({ type: 'START_INTERVIEW' });
    dispatch({ type: 'SET_VIEW', payload: 'interview' });

    // Set timer
    dispatch({ type: 'UPDATE_TIME', payload: { main: config.duration } });

    // Start main timer - use a ref to track current time
    let timeRemaining = config.duration;
    timerRef.current = setInterval(() => {
      timeRemaining -= 1;
      if (timeRemaining <= 0) {
        clearInterval(timerRef.current!);
        dispatch({ type: 'END_INTERVIEW' });
      } else {
        dispatch({ type: 'UPDATE_TIME', payload: { main: timeRemaining } });
      }
    }, 1000);

    // Add greeting message
    const greeting = getInterviewGreeting(state.selectedJob, state.selectedDifficulty, state.selectedPersonality);
    dispatch({ type: 'ADD_MESSAGE', payload: { type: 'interviewer', content: greeting } });
    
    // Speak greeting
    setTimeout(() => {
      speakText(greeting);
    }, 500);

    // Ask first question after greeting
    setTimeout(() => {
      if (questions.length > 0) {
        askQuestion(questions[0], 0);
      }
    }, greeting.length * 60 + 1500);

  }, [state.selectedJob, state.selectedDifficulty, state.selectedMode, state.selectedPersonality, state.selectedVoice, askQuestion, speakText]);

  const submitAnswer = useCallback((answer: string) => {
    if (!state.currentQuestion || !state.session) return;

    // Stop any speaking
    if (stopSpeakingRef.current) {
      stopSpeakingRef.current();
    }

    // Add answer to messages
    dispatch({ type: 'ADD_MESSAGE', payload: { type: 'candidate', content: answer } });

    // Get questions and check for follow-up or next question
    const config = DIFFICULTY_CONFIG[state.selectedDifficulty];
    const questions = getQuestionsForJob(
      state.selectedJob?.id || '',
      state.selectedDifficulty,
      config.questionCount
    );

    // Analyze answer and get interviewer response
    const { shouldAskFollowUp, followUpQuestion, response } = getInterviewerResponse(
      answer,
      state.currentQuestion,
      state.selectedDifficulty,
      state.selectedPersonality
    );

    if (shouldAskFollowUp && followUpQuestion) {
      // Ask follow-up question
      dispatch({ type: 'ADD_MESSAGE', payload: { type: 'interviewer', content: response } });
      setTimeout(() => {
        speakText(response);
      }, 1000);

      setTimeout(() => {
        const followUpQ: Question = {
          id: `${state.currentQuestion?.id}-followup`,
          type: 'behavioral',
          question: followUpQuestion,
          followUps: [],
          difficulty: [state.selectedDifficulty],
          forJobs: ['*'],
        };
        askQuestion(followUpQ, state.currentQuestionIndex);
      }, response.length * 60 + 2000);
    } else {
      // Move to next question or end
      dispatch({ type: 'ADD_MESSAGE', payload: { type: 'interviewer', content: response } });
      setTimeout(() => {
        speakText(response);
      }, 1000);

      const nextIndex = state.currentQuestionIndex + 1;
      
      if (nextIndex < questions.length) {
        setTimeout(() => {
          askQuestion(questions[nextIndex], nextIndex);
        }, response.length * 60 + 2000);
      } else {
        // End interview
        setTimeout(() => {
          const closing = getClosingStatement(state.selectedDifficulty, state.selectedPersonality, true);
          dispatch({ type: 'ADD_MESSAGE', payload: { type: 'interviewer', content: closing } });
          speakText(closing);
          
          setTimeout(() => {
            // Calculate score
            const answers = state.session?.answers || [];
            const score = calculateInterviewScore(answers, state.selectedDifficulty);
            
            // Save to history
            savePerformanceRecord({
              id: `record-${Date.now()}`,
              date: Date.now(),
              job: state.selectedJob?.title || '',
              difficulty: state.selectedDifficulty,
              mode: state.selectedMode,
              score: score.overall,
              duration: config.duration - state.timeRemaining,
              transcript: answers,
            });

            dispatch({ type: 'END_INTERVIEW' });
            dispatch({ type: 'SET_VIEW', payload: 'results' });
          }, closing.length * 60 + 1000);
        }, response.length * 60 + 2000);
      }
    }
  }, [state.currentQuestion, state.session, state.selectedDifficulty, state.selectedPersonality, state.selectedJob, state.currentQuestionIndex, askQuestion, speakText, state.timeRemaining, state.selectedMode]);

  const toggleRecording = useCallback(() => {
    if (state.isRecording) {
      // Stop recording
      if (stopRecognitionRef.current) {
        stopRecognitionRef.current();
      }
      dispatch({ type: 'SET_RECORDING', payload: false });
    } else {
      // Start recording
      if (!isRecognitionSupported()) {
        alert('Speech recognition is not supported in this browser.');
        return;
      }

      dispatch({ type: 'SET_RECORDING', payload: true });
      dispatch({ type: 'SET_CURRENT_ANSWER', payload: '' });

      stopRecognitionRef.current = startRecognition({
        onStart: () => {
          console.log('Recording started');
        },
        onResult: (result) => {
          dispatch({ type: 'SET_CURRENT_ANSWER', payload: result.transcript });
        },
        onError: (error) => {
          console.error('Recognition error:', error);
          dispatch({ type: 'SET_RECORDING', payload: false });
        },
        onEnd: () => {
          dispatch({ type: 'SET_RECORDING', payload: false });
        },
      });
    }
  }, [state.isRecording]);

  const setAnswer = useCallback((answer: string) => {
    dispatch({ type: 'SET_CURRENT_ANSWER', payload: answer });
  }, []);

  const goToDashboard = useCallback(() => {
    dispatch({ type: 'SET_VIEW', payload: 'dashboard' });
  }, []);

  const goToResults = useCallback(() => {
    dispatch({ type: 'SET_VIEW', payload: 'results' });
  }, []);

  const goToTranscript = useCallback(() => {
    dispatch({ type: 'SET_VIEW', payload: 'transcript' });
  }, []);

  const goToSetup = useCallback(() => {
    dispatch({ type: 'SET_VIEW', payload: 'setup' });
  }, []);

  const resetInterview = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    if (stopSpeakingRef.current) stopSpeakingRef.current();
    if (stopRecognitionRef.current) stopRecognitionRef.current();
    dispatch({ type: 'RESET' });
  }, []);

  const value: InterviewContextValue = {
    state,
    setJob,
    setDifficulty,
    setMode,
    setPersonality,
    setVoice,
    startInterview,
    submitAnswer,
    toggleRecording,
    setAnswer,
    goToDashboard,
    goToResults,
    goToTranscript,
    goToSetup,
    resetInterview,
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
}

export function useInterview() {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
}
