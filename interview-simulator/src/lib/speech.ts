// Speech synthesis and recognition utilities

export interface SpeechConfig {
  pitch: number;
  rate: number;
  volume: number;
  voiceURI?: string;
}

let synthesis: SpeechSynthesis | null = null;
let recognition: any = null;
let voices: SpeechSynthesisVoice[] = [];

export const initSpeech = () => {
  if (typeof window !== 'undefined') {
    synthesis = window.speechSynthesis;
    voices = synthesis?.getVoices() || [];
    
    // Load voices
    if (synthesis) {
      synthesis.onvoiceschanged = () => {
        voices = synthesis?.getVoices() || [];
      };
    }

    // Initialize speech recognition if available
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
    }
  }
};

export const getAvailableVoices = (): SpeechSynthesisVoice[] => {
  if (typeof window === 'undefined') return [];
  return window.speechSynthesis?.getVoices() || [];
};

export const getPreferredVoice = (voiceType: string): SpeechSynthesisVoice | null => {
  const allVoices = getAvailableVoices();
  if (allVoices.length === 0) return null;

  // Try to find a matching voice based on voice type
  const voicePreferences: Record<string, string[]> = {
    'professional-male': ['male', 'david', 'daniel', 'mark', 'tom'],
    'professional-female': ['female', 'samantha', 'victoria', 'karen', 'zoe'],
    'friendly': ['female', 'samantha', 'victoria', 'female'],
    'executive': ['male', 'david', 'daniel', 'male'],
    'energetic': ['female', 'samantha', 'victoria'],
    'calm': ['female', 'samantha', 'victoria', 'karen'],
  };

  const preferredNames = voicePreferences[voiceType] || [];
  
  // Find a voice matching our preferences
  for (const pref of preferredNames) {
    const found = allVoices.find(v => 
      v.name.toLowerCase().includes(pref) || 
      v.lang.toLowerCase().includes('en')
    );
    if (found) return found;
  }

  // Fallback to any English voice
  return allVoices.find(v => v.lang.startsWith('en')) || allVoices[0];
};

export const speak = (
  text: string,
  config: SpeechConfig,
  onStart?: () => void,
  onEnd?: () => void
): (() => void) => {
  if (!synthesis) {
    console.warn('Speech synthesis not available');
    return () => {};
  }

  // Cancel any ongoing speech
  synthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Apply config
  utterance.pitch = config.pitch;
  utterance.rate = config.rate;
  utterance.volume = config.volume;

  // Try to get a preferred voice
  const voice = getPreferredVoice('');
  if (voice) {
    utterance.voice = voice;
  }

  // Set up event handlers
  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = (e) => console.warn('Speech synthesis error:', e);

  synthesis.speak(utterance);

  // Return cancel function
  return () => {
    synthesis?.cancel();
  };
};

export const stopSpeaking = () => {
  if (synthesis) {
    synthesis.cancel();
  }
};

export const isSpeaking = (): boolean => {
  return synthesis?.speaking || false;
};

// Speech recognition
export interface RecognitionResult {
  transcript: string;
  isFinal: boolean;
}

export interface RecognitionCallbacks {
  onStart?: () => void;
  onResult?: (result: RecognitionResult) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

export const startRecognition = (callbacks: RecognitionCallbacks): (() => void) => {
  if (!recognition) {
    callbacks.onError?.('Speech recognition not available in this browser');
    return () => {};
  }

  let finalTranscript = '';
  
  recognition.onstart = () => {
    callbacks.onStart?.();
  };

  recognition.onresult = (event: any) => {
    let interimTranscript = '';
    
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    callbacks.onResult?.({
      transcript: finalTranscript + interimTranscript,
      isFinal: event.results[event.results.length - 1].isFinal,
    });
  };

  recognition.onerror = (event: any) => {
    callbacks.onError?.(event.error);
  };

  recognition.onend = () => {
    callbacks.onEnd?.();
  };

  try {
    recognition.start();
  } catch (e) {
    callbacks.onError?.('Failed to start recognition');
  }

  // Return stop function
  return () => {
    try {
      recognition?.stop();
    } catch (e) {
      // Ignore errors when stopping
    }
  };
};

export const stopRecognition = () => {
  if (recognition) {
    try {
      recognition.stop();
    } catch (e) {
      // Ignore
    }
  }
};

export const isRecognitionSupported = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition;
};

// Format time for display
export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};
