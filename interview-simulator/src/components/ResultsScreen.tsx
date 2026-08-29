'use client';

import React, { useEffect, useState } from 'react';
import { 
  Trophy, 
  TrendingUp, 
  Target, 
  MessageSquare, 
  Clock,
  Star,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  BarChart3,
  FileText,
  RotateCcw,
  ArrowRight,
  Home,
  ChevronRight
} from 'lucide-react';
import { useInterview } from '@/context/InterviewContext';
import { getStatistics, checkDifficultyProgression, getPerformanceHistory } from '@/lib/storage';
import { getInterviewTip, calculateInterviewScore } from '@/lib/interview-engine';
import { DIFFICULTY_CONFIG } from '@/types';

export function ResultsScreen() {
  const { state, goToSetup, goToTranscript, goToDashboard } = useInterview();
  const [animatedScore, setAnimatedScore] = useState(0);
  const [showFullFeedback, setShowFullFeedback] = useState(false);

  const score = state.score || calculateInterviewScore([], state.selectedDifficulty);
  const config = DIFFICULTY_CONFIG[state.selectedDifficulty];
  const stats = getStatistics();
  const progression = checkDifficultyProgression(state.selectedDifficulty);

  // Animate score
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = score.overall / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= score.overall) {
        setAnimatedScore(score.overall);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.round(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [score.overall]);

  const getScoreLabel = (score: number) => {
    if (score >= 90) return { label: 'Exceptional', color: 'text-emerald-400', bg: 'bg-emerald-500/20' };
    if (score >= 80) return { label: 'Above Average', color: 'text-blue-400', bg: 'bg-blue-500/20' };
    if (score >= 70) return { label: 'Average', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    if (score >= 60) return { label: 'Below Average', color: 'text-orange-400', bg: 'bg-orange-500/20' };
    return { label: 'Needs Improvement', color: 'text-red-400', bg: 'bg-red-500/20' };
  };

  const scoreInfo = getScoreLabel(score.overall);

  const categories = [
    { name: 'Communication', score: score.communication, icon: MessageSquare },
    { name: 'Confidence', score: score.confidence, icon: Target },
    { name: 'Relevance', score: score.relevance, icon: CheckCircle },
    { name: 'Technical Knowledge', score: score.technicalKnowledge, icon: BarChart3 },
    { name: 'Problem Solving', score: score.problemSolving, icon: Lightbulb },
    { name: 'Conciseness', score: score.conciseness, icon: FileText },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700/50 mb-4">
            <span className={`px-2 py-0.5 rounded text-xs font-medium bg-difficulty-${state.selectedDifficulty}`}>
              {config.label}
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-300">{state.selectedJob?.title}</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2">
            Interview Complete
          </h1>
          <p className="text-lg text-slate-400">
            Here's how you performed
          </p>
        </div>

        {/* Score Card */}
        <div className="card p-8 mb-8 animate-fade-in text-center" style={{ animationDelay: '100ms' }}>
          <div className="score-circle mx-auto mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(71, 85, 105, 0.3)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="url(#scoreGradient)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${animatedScore * 2.83} 283`}
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="score-circle-inner">
              <div className="text-5xl font-bold text-white">{animatedScore}</div>
              <div className="text-slate-400 text-sm">out of 100</div>
            </div>
          </div>

          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${scoreInfo.bg} ${scoreInfo.color} mb-4`}>
            <Trophy className="w-5 h-5" />
            <span className="font-semibold">{scoreInfo.label}</span>
          </div>

          <p className="text-slate-400 max-w-md mx-auto">
            {score.overall >= 80 
              ? "Excellent performance! You demonstrated strong interview skills and provided detailed, relevant answers."
              : score.overall >= 60
              ? "Good effort! With more practice, you'll continue to improve your interview performance."
              : "Keep practicing! Focus on the areas below to strengthen your interview skills."}
          </p>

          {/* Progression Message */}
          {progression.isReady && (
            <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-emerald-400" />
                <div className="text-left">
                  <div className="font-semibold text-emerald-400">Ready for the next level!</div>
                  <div className="text-sm text-slate-400">{progression.message}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Score Breakdown */}
        <div className="card p-6 mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            Score Breakdown
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((cat, index) => (
              <div 
                key={cat.name} 
                className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/30 animate-fade-in"
                style={{ animationDelay: `${300 + index * 50}ms` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <cat.icon className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-300 font-medium">{cat.name}</span>
                  </div>
                  <span className={`font-bold ${
                    cat.score >= 80 ? 'text-emerald-400' :
                    cat.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {cat.score}/100
                  </span>
                </div>
                <div className="progress-bar">
                  <div 
                    className={`progress-bar-fill ${
                      cat.score >= 80 ? 'bg-emerald-500' :
                      cat.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${cat.score}%`, transition: `width 1s ease-out ${0.5 + index * 0.1}s` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">{getInterviewTip(cat.score, cat.name.toLowerCase().replace(' ', ''))}</p>
              </div>
            ))}
          </div>
        </div>

        {/* STAR Analysis (if applicable) */}
        {score.starAnalysis && (
          <div className="card p-6 mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400" />
              STAR Framework Analysis
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: 'Situation', score: score.starAnalysis.situation },
                { name: 'Task', score: score.starAnalysis.task },
                { name: 'Action', score: score.starAnalysis.action },
                { name: 'Result', score: score.starAnalysis.result },
              ].map((item, index) => (
                <div key={item.name} className="text-center p-4 bg-slate-800/30 rounded-xl">
                  <div className="text-3xl font-bold text-white mb-1">{item.score}</div>
                  <div className="text-sm text-slate-400">{item.name}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-slate-300">
                  <strong className="text-blue-400">Tip:</strong> The STAR method helps you structure behavioral answers. 
                  {score.starAnalysis.result < 70 && " Focus on describing measurable outcomes and results."}
                  {score.starAnalysis.action < 70 && " Try to be more specific about YOUR actions, not just the team's."}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Summary */}
        <div className="card p-6 mb-8 animate-fade-in" style={{ animationDelay: '500ms' }}>
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-purple-400" />
            Your Statistics
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-800/30 rounded-xl text-center">
              <div className="text-3xl font-bold text-white">{stats.totalInterviews}</div>
              <div className="text-sm text-slate-400">Total Interviews</div>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-xl text-center">
              <div className="text-3xl font-bold text-blue-400">{stats.averageScore}</div>
              <div className="text-sm text-slate-400">Average Score</div>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-xl text-center">
              <div className="text-3xl font-bold text-emerald-400">{stats.bestScore}</div>
              <div className="text-sm text-slate-400">Best Score</div>
            </div>
            <div className="p-4 bg-slate-800/30 rounded-xl text-center">
              <div className="text-3xl font-bold text-purple-400">
                {Math.floor(stats.totalTime / 60)}m
              </div>
              <div className="text-sm text-slate-400">Total Practice</div>
            </div>
          </div>

          {/* Performance Trend */}
          {stats.recentTrend.length > 1 && (
            <div className="mt-6">
              <div className="text-sm text-slate-400 mb-3">Recent Performance Trend</div>
              <div className="flex items-end gap-2 h-24">
                {stats.recentTrend.map((score, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-1">
                    <div 
                      className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t"
                      style={{ height: `${score}%` }}
                    />
                    <span className="text-xs text-slate-500">{score}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: '600ms' }}>
          <button
            onClick={goToTranscript}
            className="btn btn-secondary flex-1"
          >
            <FileText className="w-5 h-5" />
            View Transcript
          </button>
          <button
            onClick={goToDashboard}
            className="btn btn-secondary flex-1"
          >
            <BarChart3 className="w-5 h-5" />
            Dashboard
          </button>
          <button
            onClick={goToSetup}
            className="btn btn-primary flex-1"
          >
            <RotateCcw className="w-5 h-5" />
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
