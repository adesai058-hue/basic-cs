'use client';

import React, { useEffect } from 'react';
import { InterviewProvider, useInterview } from '@/context/InterviewContext';
import { Header } from '@/components/Header';
import { SetupScreen } from '@/components/SetupScreen';
import { InterviewScreen } from '@/components/InterviewScreen';
import { ResultsScreen } from '@/components/ResultsScreen';
import { TranscriptScreen } from '@/components/TranscriptScreen';
import { DashboardScreen } from '@/components/DashboardScreen';
import { initSpeech } from '@/lib/speech';

function InterviewApp() {
  const { state } = useInterview();

  useEffect(() => {
    initSpeech();
  }, []);

  return (
    <main className="min-h-screen">
      <Header />
      
      {state.view === 'setup' && <SetupScreen />}
      {state.view === 'interview' && <InterviewScreen />}
      {state.view === 'results' && <ResultsScreen />}
      {state.view === 'transcript' && <TranscriptScreen />}
      {state.view === 'dashboard' && <DashboardScreen />}
    </main>
  );
}

export default function Home() {
  return (
    <InterviewProvider>
      <InterviewApp />
    </InterviewProvider>
  );
}
