'use client';

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Trophy, 
  Clock,
  Target,
  Trash2,
  BarChart3,
  Calendar,
  Briefcase,
  ChevronRight,
  RotateCcw,
  AlertTriangle
} from 'lucide-react';
import { useInterview } from '@/context/InterviewContext';
import { getPerformanceHistory, getStatistics, clearPerformanceHistory, checkDifficultyProgression } from '@/lib/storage';
import { DIFFICULTY_CONFIG } from '@/types';

export function DashboardScreen() {
  const { goToSetup } = useInterview();
  const [history, setHistory] = useState(getPerformanceHistory);
  const stats = getStatistics();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleClearHistory = () => {
    clearPerformanceHistory();
    setHistory([]);
    setShowClearConfirm(false);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      beginner: 'bg-green-500/20 text-green-400',
      intermediate: 'bg-blue-500/20 text-blue-400',
      advanced: 'bg-orange-500/20 text-orange-400',
      expert: 'bg-red-500/20 text-red-400',
    };
    return colors[difficulty] || colors.intermediate;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  // Sort history by date (newest first)
  const sortedHistory = [...history].sort((a, b) => b.date - a.date);

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-slate-400">Track your interview practice progress</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-sm text-slate-400">Total Interviews</div>
            </div>
            <div className="text-3xl font-bold text-white">{stats.totalInterviews}</div>
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-sm text-slate-400">Average Score</div>
            </div>
            <div className="text-3xl font-bold text-white">{stats.averageScore}</div>
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-yellow-400" />
              </div>
              <div className="text-sm text-slate-400">Best Score</div>
            </div>
            <div className="text-3xl font-bold text-emerald-400">{stats.bestScore}</div>
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-sm text-slate-400">Total Practice</div>
            </div>
            <div className="text-3xl font-bold text-white">
              {Math.floor(stats.totalTime / 60)}m
            </div>
          </div>
        </div>

        {/* Performance by Difficulty */}
        {Object.keys(stats.byDifficulty).length > 0 && (
          <div className="card p-6 mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-400" />
              Performance by Difficulty
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(stats.byDifficulty).map(([diff, data]) => {
                const config = DIFFICULTY_CONFIG[diff as keyof typeof DIFFICULTY_CONFIG];
                const progression = checkDifficultyProgression(diff);
                
                return (
                  <div 
                    key={diff}
                    className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/30"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(diff)}`}>
                        {config?.label || diff}
                      </span>
                      <span className="text-sm text-slate-400">×{data.count}</span>
                    </div>
                    <div className={`text-2xl font-bold ${getScoreColor(data.avgScore)}`}>
                      {data.avgScore}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">avg score</div>
                    
                    {progression.isReady && (
                      <div className="mt-2 text-xs text-emerald-400 flex items-center gap-1">
                        <ChevronRight className="w-3 h-3" />
                        Ready to advance!
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Performance by Job */}
        {Object.keys(stats.byJob).length > 0 && (
          <div className="card p-6 mb-8 animate-fade-in" style={{ animationDelay: '300ms' }}>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-purple-400" />
              Performance by Role
            </h2>
            <div className="space-y-3">
              {Object.entries(stats.byJob)
                .sort((a, b) => b[1].avgScore - a[1].avgScore)
                .slice(0, 6)
                .map(([job, data]) => (
                  <div 
                    key={job}
                    className="flex items-center justify-between p-3 bg-slate-800/30 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-slate-400" />
                      </div>
                      <span className="font-medium text-white">{job}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-slate-400">{data.count} interviews</span>
                      <span className={`font-bold ${getScoreColor(data.avgScore)}`}>
                        {data.avgScore}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Recent History */}
        <div className="card p-6 mb-8 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Recent Interviews
            </h2>
            {history.length > 0 && (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear History
              </button>
            )}
          </div>

          {sortedHistory.length === 0 ? (
            <div className="text-center py-12">
              <LayoutDashboard className="w-12 h-12 mx-auto mb-4 text-slate-600" />
              <p className="text-slate-400 mb-4">No interview history yet</p>
              <button onClick={goToSetup} className="btn btn-primary">
                <RotateCcw className="w-4 h-4" />
                Start Your First Interview
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedHistory.slice(0, 10).map((record) => (
                <div 
                  key={record.id}
                  className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl border border-slate-700/30 hover:border-slate-600/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold ${
                      record.score >= 80 ? 'bg-emerald-500/20 text-emerald-400' :
                      record.score >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {record.score}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{record.job}</div>
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(record.difficulty)}`}>
                          {DIFFICULTY_CONFIG[record.difficulty].label}
                        </span>
                        <span>•</span>
                        <span>{formatDate(record.date)}</span>
                        <span>•</span>
                        <span>{Math.floor(record.duration / 60)}m {record.duration % 60}s</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-600" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Start New Interview */}
        <div className="text-center animate-fade-in" style={{ animationDelay: '500ms' }}>
          <button onClick={goToSetup} className="btn btn-primary text-lg px-8 py-4">
            <RotateCcw className="w-5 h-5" />
            Start New Interview
          </button>
        </div>
      </div>

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full p-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Clear History</h3>
                <p className="text-sm text-slate-400">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-slate-300 mb-6">
              Are you sure you want to delete all your interview history? This will permanently remove all your progress data.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleClearHistory}
                className="btn bg-red-600 hover:bg-red-700 text-white flex-1"
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
