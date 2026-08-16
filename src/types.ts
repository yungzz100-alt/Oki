export type TargetLanguageCode = 
  | 'my' // Burmese (မြန်မာ)
  | 'es' // Spanish
  | 'fr' // French
  | 'de' // German
  | 'ja' // Japanese
  | 'zh' // Chinese
  | 'ko' // Korean
  | 'hi' // Hindi
  | 'th' // Thai
  | 'vi' // Vietnamese
  | 'en'; // English

export interface LanguageInfo {
  code: TargetLanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  isFeatured?: boolean;
}

export interface SubtitleCue {
  id: string;
  start: number; // in seconds
  end: number;   // in seconds
  speaker?: string;
  originalText: string;
  translatedText: string;
  burmesePhonetic?: string; // Optional phonetic breakdown for Burmese learners
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'female' | 'male' | 'neutral';
  tone: string;
  language: TargetLanguageCode;
  provider: 'gemini' | 'web-speech';
  geminiVoiceName?: 'Kore' | 'Puck' | 'Charon' | 'Zephyr' | 'Fenrir';
}

export interface VoiceSettings {
  voiceId: string;
  speed: number;   // 0.75 - 1.5
  pitch: number;   // 0.8 - 1.2
  originalVolume: number; // 0 - 1
  dubVolume: number;      // 0 - 1
  emotion: 'natural' | 'professional' | 'energetic' | 'calm' | 'narrative';
}

export interface SampleVideo {
  id: string;
  title: string;
  description: string;
  duration: number;
  category: string;
  videoUrl: string;
  thumbnailUrl: string;
  initialLanguage: string;
  preloadedCues?: SubtitleCue[];
}

export type TranslationStatus = 
  | 'idle'
  | 'processing-video'
  | 'transcribing'
  | 'translating'
  | 'generating-voice'
  | 'ready'
  | 'error';

export interface TranslationProject {
  id: string;
  title: string;
  videoUrl: string;
  videoMimeType: string;
  sourceLanguage: string;
  targetLanguage: TargetLanguageCode;
  status: TranslationStatus;
  progress: number; // 0 - 100
  statusMessage: string;
  cues: SubtitleCue[];
  dubbedAudioUrl?: string;
  voiceSettings: VoiceSettings;
  summary?: string;
  detectedTopic?: string;
  errorMessage?: string;
}
