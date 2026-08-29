'use client';

import React from 'react';
import { Mic2, Settings, LayoutDashboard, Home } from 'lucide-react';
import { useInterview } from '@/context/InterviewContext';

export function Header() {
  const { state, goToDashboard, goToSetup } = useInterview();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Mic2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">AI Interview Simulator</h1>
              <p className="text-xs text-slate-400">Practice makes perfect</p>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            {state.view !== 'setup' && (
              <button
                onClick={goToSetup}
                className="btn btn-secondary text-sm"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">New Interview</span>
              </button>
            )}
            {state.view !== 'dashboard' && state.view !== 'setup' && (
              <button
                onClick={goToDashboard}
                className="btn btn-secondary text-sm"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
