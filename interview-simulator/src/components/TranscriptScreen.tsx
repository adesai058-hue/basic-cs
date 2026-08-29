'use client';

import React from 'react';
import { 
  FileText, 
  Bot, 
  User, 
  ArrowLeft,
  Copy,
  Download
} from 'lucide-react';
import { useInterview } from '@/context/InterviewContext';
import { DIFFICULTY_CONFIG } from '@/types';

export function TranscriptScreen() {
  const { state, goToResults } = useInterview();
  const config = DIFFICULTY_CONFIG[state.selectedDifficulty];

  const copyToClipboard = () => {
    const transcriptText = state.interviewMessages
      .map(m => `${m.type === 'interviewer' ? 'INTERVIEWER' : 'YOU'}: ${m.content}`)
      .join('\n\n');
    
    navigator.clipboard.writeText(transcriptText);
  };

  const downloadTranscript = () => {
    const transcriptText = [
      `AI Interview Simulator - Transcript`,
      `================================`,
      `Position: ${state.selectedJob?.title}`,
      `Difficulty: ${config.label}`,
      `Date: ${new Date().toLocaleDateString()}`,
      ``,
      `================================`,
      ``,
      ...state.interviewMessages.map(m => 
        `${m.type === 'interviewer' ? 'INTERVIEWER' : 'YOU'}: ${m.content}`
      ),
    ].join('\n\n');

    const blob = new Blob([transcriptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-transcript-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <button
              onClick={goToResults}
              className="flex items-center gap-2 text-slate-400 hover:text-white mb-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Results
            </button>
            <h1 className="text-3xl font-bold text-white">Interview Transcript</h1>
            <p className="text-slate-400">
              {state.selectedJob?.title} • {config.label} Difficulty
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={copyToClipboard}
              className="btn btn-secondary"
              title="Copy to clipboard"
            >
              <Copy className="w-4 h-4" />
              Copy
            </button>
            <button
              onClick={downloadTranscript}
              className="btn btn-secondary"
              title="Download transcript"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>

        {/* Transcript */}
        <div className="card p-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="space-y-6">
            {state.interviewMessages.map((message, index) => (
              <div 
                key={message.id}
                className={`flex gap-4 animate-slide-in`}
                style={{ animationDelay: `${index * 30}ms` }}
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

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white">
                      {message.type === 'interviewer' ? 'Interviewer' : 'You'}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(message.timestamp).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  </div>
                  <div className={`p-4 rounded-xl ${
                    message.type === 'interviewer'
                      ? 'bg-slate-800/50 text-slate-100'
                      : 'bg-blue-600/20 text-slate-100 border border-blue-500/20'
                  }`}>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {state.interviewMessages.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No transcript available</p>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mt-6 p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>{state.interviewMessages.length} messages</span>
            <span>Interview duration: ~{config.duration / 60} minutes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
