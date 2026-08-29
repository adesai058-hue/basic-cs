// Local storage utilities for persistence

import { PerformanceRecord, InterviewAnswer } from '@/types';

const STORAGE_KEYS = {
  PERFORMANCE_HISTORY: 'interview-simulator-history',
  SETTINGS: 'interview-simulator-settings',
};

export interface StoredSettings {
  theme: 'light' | 'dark';
  defaultDifficulty: string;
  defaultVoice: string;
  soundEnabled: boolean;
}

// Get performance history
export const getPerformanceHistory = (): PerformanceRecord[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PERFORMANCE_HISTORY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error('Error reading performance history:', e);
    return [];
  }
};

// Save performance record
export const savePerformanceRecord = (record: PerformanceRecord): void => {
  if (typeof window === 'undefined') return;
  
  try {
    const history = getPerformanceHistory();
    history.push(record);
    
    // Keep only last 100 records
    if (history.length > 100) {
      history.shift();
    }
    
    localStorage.setItem(STORAGE_KEYS.PERFORMANCE_HISTORY, JSON.stringify(history));
  } catch (e) {
    console.error('Error saving performance record:', e);
  }
};

// Clear performance history
export const clearPerformanceHistory = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.PERFORMANCE_HISTORY);
};

// Get settings
export const getSettings = (): StoredSettings => {
  if (typeof window === 'undefined') {
    return {
      theme: 'dark',
      defaultDifficulty: 'intermediate',
      defaultVoice: 'professional-male',
      soundEnabled: true,
    };
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return stored ? JSON.parse(stored) : {
      theme: 'dark',
      defaultDifficulty: 'intermediate',
      defaultVoice: 'professional-male',
      soundEnabled: true,
    };
  } catch (e) {
    return {
      theme: 'dark',
      defaultDifficulty: 'intermediate',
      defaultVoice: 'professional-male',
      soundEnabled: true,
    };
  }
};

// Save settings
export const saveSettings = (settings: Partial<StoredSettings>): void => {
  if (typeof window === 'undefined') return;
  
  try {
    const current = getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving settings:', e);
  }
};

// Get statistics
export const getStatistics = () => {
  const history = getPerformanceHistory();
  
  if (history.length === 0) {
    return {
      totalInterviews: 0,
      averageScore: 0,
      bestScore: 0,
      totalTime: 0,
      byDifficulty: {} as Record<string, { count: number; avgScore: number }>,
      byJob: {} as Record<string, { count: number; avgScore: number }>,
      recentTrend: [] as number[],
    };
  }

  const totalInterviews = history.length;
  const scores = history.map(h => h.score);
  const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const bestScore = Math.max(...scores);
  const totalTime = history.reduce((a, h) => a + h.duration, 0);

  // Group by difficulty
  const byDifficulty: Record<string, { count: number; total: number; avgScore: number }> = {};
  history.forEach(h => {
    if (!byDifficulty[h.difficulty]) {
      byDifficulty[h.difficulty] = { count: 0, total: 0, avgScore: 0 };
    }
    byDifficulty[h.difficulty].count++;
    byDifficulty[h.difficulty].total += h.score;
  });

  Object.keys(byDifficulty).forEach(key => {
    byDifficulty[key] = {
      count: byDifficulty[key].count,
      total: byDifficulty[key].total,
      avgScore: Math.round(byDifficulty[key].total / byDifficulty[key].count),
    };
  });

  // Group by job
  const byJob: Record<string, { count: number; total: number; avgScore: number }> = {};
  history.forEach(h => {
    if (!byJob[h.job]) {
      byJob[h.job] = { count: 0, total: 0, avgScore: 0 };
    }
    byJob[h.job].count++;
    byJob[h.job].total += h.score;
  });

  Object.keys(byJob).forEach(key => {
    byJob[key] = {
      count: byJob[key].count,
      total: byJob[key].total,
      avgScore: Math.round(byJob[key].total / byJob[key].count),
    };
  });

  // Recent trend (last 10)
  const recentTrend = history.slice(-10).map(h => h.score);

  return {
    totalInterviews,
    averageScore,
    bestScore,
    totalTime,
    byDifficulty,
    byJob,
    recentTrend,
  };
};

// Check if user is ready for next difficulty
export const checkDifficultyProgression = (difficulty: string): {
  isReady: boolean;
  message: string;
  recommendedNext: string | null;
} => {
  const history = getPerformanceHistory();
  const byDifficulty = history.filter(h => h.difficulty === difficulty);
  
  if (byDifficulty.length < 3) {
    return {
      isReady: false,
      message: `Complete ${3 - byDifficulty.length} more ${difficulty} interview(s) to unlock the next level.`,
      recommendedNext: null,
    };
  }

  const avgScore = byDifficulty.reduce((a, h) => a + h.score, 0) / byDifficulty.length;
  
  if (avgScore >= 75) {
    const nextLevels: Record<string, string> = {
      beginner: 'intermediate',
      intermediate: 'advanced',
      advanced: 'expert',
    };
    
    return {
      isReady: true,
      message: `Great job! You've completed ${byDifficulty.length} ${difficulty} interviews with an average score of ${Math.round(avgScore)}. You're ready for the next challenge!`,
      recommendedNext: nextLevels[difficulty] || null,
    };
  }

  return {
    isReady: false,
    message: `Your average score of ${Math.round(avgScore)} on ${difficulty} interviews suggests more practice would help before advancing.`,
    recommendedNext: null,
  };
};
