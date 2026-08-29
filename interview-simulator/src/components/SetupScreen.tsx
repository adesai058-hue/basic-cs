'use client';

import React, { useState } from 'react';
import { 
  Briefcase, 
  ChevronRight, 
  ChevronDown,
  Monitor,
  Mic,
  Users,
  Zap,
  Target,
  Clock,
  TrendingUp
} from 'lucide-react';
import { 
  Job, 
  Difficulty, 
  InterviewMode,
  InterviewerPersonality,
  VoiceType,
  DIFFICULTY_CONFIG,
  VOICE_CONFIGS,
  PERSONALITY_CONFIGS
} from '@/types';
import { JOBS, getJobsByCategory, CATEGORY_LABELS } from '@/data/jobs';
import { useInterview } from '@/context/InterviewContext';

const DIFFICULTIES: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert'];
const MODES: { id: InterviewMode; name: string; description: string; icon: string }[] = [
  { id: 'standard', name: 'Standard', description: 'Regular professional interview', icon: '📋' },
  { id: 'behavioral', name: 'Behavioral', description: 'Focus on past experiences', icon: '🎯' },
  { id: 'technical', name: 'Technical', description: 'Job-specific technical questions', icon: '💻' },
  { id: 'rapid-fire', name: 'Rapid Fire', description: 'Quick questions, less time', icon: '⚡' },
  { id: 'stress', name: 'Stress Test', description: 'Challenging pressure questions', icon: '🔥' },
  { id: 'custom', name: 'Custom', description: 'Configure your own interview', icon: '⚙️' },
];

export function SetupScreen() {
  const { 
    state, 
    setJob, 
    setDifficulty, 
    setMode,
    setPersonality,
    setVoice,
    startInterview 
  } = useInterview();

  const [expandedCategory, setExpandedCategory] = useState<string | null>('technology');
  const [step, setStep] = useState(1);

  const jobsByCategory = getJobsByCategory();

  const handleStartInterview = () => {
    if (state.selectedJob) {
      startInterview();
    }
  };

  const canProceedToNext = () => {
    switch (step) {
      case 1: return state.selectedJob !== null;
      case 2: return true;
      case 3: return true;
      case 4: return true;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Master Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Interview</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Practice with AI-powered interviews tailored to your target role. 
            Get personalized feedback and track your progress.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center gap-2">
            {[
              { num: 1, label: 'Career', icon: Briefcase },
              { num: 2, label: 'Difficulty', icon: Target },
              { num: 3, label: 'Interviewer', icon: Users },
              { num: 4, label: 'Review', icon: Zap },
            ].map((s, i) => (
              <React.Fragment key={s.num}>
                {i > 0 && (
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                )}
                <button
                  onClick={() => s.num < step && setStep(s.num)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    step >= s.num 
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                      : 'bg-slate-800/50 text-slate-500 border border-slate-700/50'
                  } ${s.num < step ? 'cursor-pointer hover:bg-slate-700/50' : ''}`}
                >
                  <s.icon className="w-4 h-4" />
                  <span className="text-sm font-medium hidden sm:inline">{s.label}</span>
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="card p-6 sm:p-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
          {/* Step 1: Career Selection */}
          {step === 1 && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Choose Your Career</h2>
                <p className="text-slate-400">Select the position you want to practice interviewing for</p>
              </div>

              <div className="space-y-3">
                {Object.entries(jobsByCategory).map(([category, jobs]) => (
                  <div key={category} className="border border-slate-700/50 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setExpandedCategory(expandedCategory === category ? null : category)}
                      className="w-full flex items-center justify-between p-4 bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                    >
                      <span className="text-lg font-semibold text-white">
                        {CATEGORY_LABELS[category] || category}
                      </span>
                      {expandedCategory === category ? (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-slate-400" />
                      )}
                    </button>
                    
                    {expandedCategory === category && (
                      <div className="p-4 bg-slate-900/30 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {jobs.map((job) => (
                          <button
                            key={job.id}
                            onClick={() => setJob(job)}
                            className={`text-left p-4 rounded-xl transition-all ${
                              state.selectedJob?.id === job.id
                                ? 'card-selected'
                                : 'bg-slate-800/30 hover:bg-slate-800/50 border border-slate-700/30 hover:border-slate-600/50'
                            }`}
                          >
                            <div className="font-semibold text-white">{job.title}</div>
                            <div className="text-sm text-slate-400 mt-1">{job.description}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Difficulty & Mode */}
          {step === 2 && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Select Difficulty</h2>
                <p className="text-slate-400">Choose the challenge level that matches your experience</p>
              </div>

              {/* Difficulty Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {DIFFICULTIES.map((diff) => {
                  const config = DIFFICULTY_CONFIG[diff];
                  const isSelected = state.selectedDifficulty === diff;
                  const colorMap: Record<string, string> = {
                    beginner: 'from-green-500/20 to-green-600/10 border-green-500/30',
                    intermediate: 'from-blue-500/20 to-blue-600/10 border-blue-500/30',
                    advanced: 'from-orange-500/20 to-orange-600/10 border-orange-500/30',
                    expert: 'from-red-500/20 to-red-600/10 border-red-500/30',
                  };
                  const textColorMap: Record<string, string> = {
                    beginner: 'text-green-400',
                    intermediate: 'text-blue-400',
                    advanced: 'text-orange-400',
                    expert: 'text-red-400',
                  };

                  return (
                    <button
                      key={diff}
                      onClick={() => setDifficulty(diff)}
                      className={`p-5 rounded-xl border transition-all ${
                        isSelected
                          ? `bg-gradient-to-br ${colorMap[diff]} shadow-lg`
                          : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600/50'
                      }`}
                    >
                      <div className={`text-3xl font-bold mb-2 ${textColorMap[diff]}`}>
                        {config.label}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
                        <Clock className="w-4 h-4" />
                        {config.duration / 60} min
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
                        <Target className="w-4 h-4" />
                        ~{config.questionCount} questions
                      </div>
                      <p className="text-xs text-slate-500">{config.description}</p>
                    </button>
                  );
                })}
              </div>

              {/* Interview Modes */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white mb-4">Interview Type</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {MODES.map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => setMode(mode.id)}
                      className={`p-4 rounded-xl border transition-all text-left ${
                        state.selectedMode === mode.id
                          ? 'card-selected'
                          : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600/50'
                      }`}
                    >
                      <div className="text-2xl mb-2">{mode.icon}</div>
                      <div className="font-semibold text-white">{mode.name}</div>
                      <div className="text-xs text-slate-400 mt-1">{mode.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Interviewer Configuration */}
          {step === 3 && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Configure Your Interviewer</h2>
                <p className="text-slate-400">Customize the voice and personality of your AI interviewer</p>
              </div>

              {/* Voice Selection */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Mic className="w-5 h-5 text-blue-400" />
                  Voice
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(Object.keys(VOICE_CONFIGS) as VoiceType[]).map((voiceId) => {
                    const voice = VOICE_CONFIGS[voiceId];
                    const isSelected = state.selectedVoice === voiceId;

                    return (
                      <button
                        key={voiceId}
                        onClick={() => setVoice(voiceId)}
                        className={`p-4 rounded-xl border transition-all text-left ${
                          isSelected
                            ? 'card-selected'
                            : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600/50'
                        }`}
                      >
                        <div className="text-2xl mb-2">{voice.icon}</div>
                        <div className="font-semibold text-white">{voice.name}</div>
                        <div className="text-xs text-slate-400 mt-1">{voice.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personality Selection */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-purple-400" />
                  Personality
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(Object.keys(PERSONALITY_CONFIGS) as InterviewerPersonality[]).map((personalityId) => {
                    const personality = PERSONALITY_CONFIGS[personalityId];
                    const isSelected = state.selectedPersonality === personalityId;

                    return (
                      <button
                        key={personalityId}
                        onClick={() => setPersonality(personalityId)}
                        className={`p-4 rounded-xl border transition-all text-left ${
                          isSelected
                            ? 'card-selected'
                            : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600/50'
                        }`}
                      >
                        <div className="text-2xl mb-2">{personality.emoji}</div>
                        <div className="font-semibold text-white">{personality.name}</div>
                        <div className="text-xs text-slate-400 mt-1">{personality.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review & Start */}
          {step === 4 && state.selectedJob && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Ready to Begin</h2>
                <p className="text-slate-400">Review your settings and start your interview</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-sm text-slate-400">Position</div>
                      <div className="text-xl font-bold text-white">{state.selectedJob.title}</div>
                    </div>
                  </div>
                  <p className="text-slate-400">{state.selectedJob.description}</p>
                </div>

                <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-sm text-slate-400">Difficulty</div>
                      <div className={`text-xl font-bold ${state.selectedDifficulty === 'beginner' ? 'text-green-400' : state.selectedDifficulty === 'intermediate' ? 'text-blue-400' : state.selectedDifficulty === 'advanced' ? 'text-orange-400' : 'text-red-400'}`}>
                        {DIFFICULTY_CONFIG[state.selectedDifficulty].label}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {DIFFICULTY_CONFIG[state.selectedDifficulty].duration / 60} min
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="w-4 h-4" />
                      ~{DIFFICULTY_CONFIG[state.selectedDifficulty].questionCount} questions
                    </span>
                  </div>
                </div>

                <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{VOICE_CONFIGS[state.selectedVoice].icon}</span>
                    <div>
                      <div className="text-sm text-slate-400">Voice</div>
                      <div className="text-lg font-semibold text-white">{VOICE_CONFIGS[state.selectedVoice].name}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700/50">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{PERSONALITY_CONFIGS[state.selectedPersonality].emoji}</span>
                    <div>
                      <div className="text-sm text-slate-400">Personality</div>
                      <div className="text-lg font-semibold text-white">{PERSONALITY_CONFIGS[state.selectedPersonality].name}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-8">
                <div className="flex items-start gap-3">
                  <Monitor className="w-6 h-6 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-blue-400 mb-1">Interview Tips</div>
                    <ul className="text-sm text-slate-400 space-y-1">
                      <li>• Answer questions with specific examples and measurable results</li>
                      <li>• Use the STAR method for behavioral questions</li>
                      <li>• Be yourself - this is practice to help you improve</li>
                      <li>• You can type your answers or use voice input</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-slate-700/50">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="btn btn-secondary"
              >
                Previous
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canProceedToNext()}
                className="btn btn-primary"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleStartInterview}
                disabled={!state.selectedJob}
                className="btn btn-success text-lg px-8 py-4"
              >
                <Zap className="w-5 h-5" />
                Start Interview
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
