'use client';

import React, { useEffect, useRef, useState } from 'react';
import { 
  Mic, 
  MicOff, 
  Send, 
  Clock, 
  User,
  Bot,
  ChevronDown,
  Volume2,
  VolumeX,
  SkipForward
} from 'lucide-react';
import { useInterview } from '@/context/InterviewContext';
import { formatTime } from '@/lib/speech';
import { DIFFICULTY_CONFIG, PERSONALITY_CONFIGS } from '@/types';

export function InterviewScreen() {
  const { 
    state, 
    submitAnswer, 
    toggleRecording, 
    setAnswer 
  } = useInterview();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isMuted, setIsMuted] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.interviewMessages]);

  const handleSubmit = () => {
    if (state.currentAnswer.trim()) {
      submitAnswer(state.currentAnswer.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const config = DIFFICULTY_CONFIG[state.selectedDifficulty];
  const personality = PERSONALITY_CONFIGS[state.selectedPersonality];

  const timePercent = (state.timeRemaining / config.duration) * 100;
  const isTimeWarning = state.timeRemaining < 60;

  return (
    <div className="min-h-screen pt-20 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
        {/* Interview Header */}
        <div className="glass rounded-t-2xl border-b border-slate-700/50 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-bold text-white">
                  {state.selectedJob?.title} Interview
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium bg-difficulty-${state.selectedDifficulty}`}>
                    {config.label}
                  </span>
                  <span className="text-slate-400">
                    {personality.emoji} {personality.name}
                  </span>
                </div>
              </div>
            </div>

            {/* Timer */}
            <div className={`flex items-center gap-2 ${isTimeWarning ? 'timer-warning' : ''}`}>
              <Clock className={`w-5 h-5 ${isTimeWarning ? 'text-red-400' : 'text-slate-400'}`} />
              <span className={`text-2xl font-mono font-bold ${isTimeWarning ? 'text-red-400' : 'text-white'}`}>
                {formatTime(state.timeRemaining)}
              </span>
            </div>
          </div>

          {/* Time Progress */}
          <div className="progress-bar">
            <div 
              className={`progress-bar-fill ${isTimeWarning ? 'bg-red-500' : ''}`}
              style={{ width: `${timePercent}%` }}
            />
          </div>

          {/* Sound Toggle */}
          <div className="flex justify-end mt-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors"
              title={isMuted ? 'Unmute interviewer' : 'Mute interviewer'}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-slate-400" />
              ) : (
                <Volume2 className="w-5 h-5 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 glass border-x border-slate-700/50 overflow-y-auto p-4 space-y-4">
          {state.interviewMessages.map((message, index) => (
            <div
              key={message.id}
              className={`flex gap-3 animate-slide-in ${message.type === 'interviewer' ? '' : 'flex-row-reverse'}`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${
                message.type === 'interviewer'
                  ? 'bg-gradient-to-br from-blue-500 to-purple-600'
                  : 'bg-gradient-to-br from-emerald-500 to-teal-600'
              }`}>
                {message.type === 'interviewer' ? (
                  <Bot className="w-5 h-5 text-white" />
                ) : (
                  <User className="w-5 h-5 text-white" />
                )}
              </div>

              {/* Message Bubble */}
              <div className={`max-w-[75%] ${message.type === 'candidate' ? 'text-right' : ''}`}>
                <div className={`text-xs text-slate-500 mb-1 ${
                  message.type === 'candidate' ? 'text-right' : ''
                }`}>
                  {message.type === 'interviewer' ? 'Interviewer' : 'You'}
                </div>
                <div className={`inline-block p-4 rounded-2xl ${
                  message.type === 'interviewer'
                    ? 'bg-slate-800/80 text-slate-100 rounded-tl-sm'
                    : 'bg-blue-600/80 text-white rounded-tr-sm'
                }`}>
                  {message.content}
                </div>
              </div>
            </div>
          ))}

          {/* Speaking Indicator */}
          {state.isSpeaking && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-slate-800/80 p-4 rounded-2xl rounded-tl-sm">
                <div className="sound-wave">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Answer Input Area */}
        <div className="glass rounded-b-2xl border-t border-slate-700/50 p-4">
          {/* Current Question */}
          {state.currentQuestion && !state.isAskingQuestion && (
            <div className="mb-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
              <div className="text-xs text-slate-500 mb-1">Current Question</div>
              <div className="text-white font-medium">
                {state.currentQuestion.question}
              </div>
            </div>
          )}

          {/* Answer Input */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={state.currentAnswer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={state.isAskingQuestion ? 'Wait for the question...' : 'Type your answer here...'}
                disabled={state.isAskingQuestion}
                className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 pr-12 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 resize-none transition-colors disabled:opacity-50"
                rows={3}
              />
              
              {/* Recording indicator */}
              {state.isRecording && (
                <div className="absolute right-3 bottom-3 flex items-center gap-2 text-red-400">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-xs">Recording...</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2">
              {/* Voice Recording Button */}
              <button
                onClick={toggleRecording}
                disabled={state.isAskingQuestion}
                className={`p-3 rounded-xl transition-all ${
                  state.isRecording
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-slate-700/50 hover:bg-slate-700 text-slate-300'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                title={state.isRecording ? 'Stop recording' : 'Start voice input'}
              >
                {state.isRecording ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={!state.currentAnswer.trim() || state.isAskingQuestion}
                className="p-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                title="Submit answer"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Helper Text */}
          <div className="flex justify-between items-center mt-3 text-xs text-slate-500">
            <span>Press Enter to submit • Shift+Enter for new line</span>
            <span>Press 🎤 for voice input</span>
          </div>
        </div>
      </div>
    </div>
  );
}
