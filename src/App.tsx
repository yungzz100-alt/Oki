import React, { useState, useEffect } from 'react';
import { 
  Header 
} from './components/Header';
import { 
  VideoUploader 
} from './components/VideoUploader';
import { 
  VideoPlayerWithSubtitles 
} from './components/VideoPlayerWithSubtitles';
import { 
  SubtitleEditor 
} from './components/SubtitleEditor';
import { 
  VoiceSettings 
} from './components/VoiceSettings';
import { 
  ExportModal 
} from './components/ExportModal';

import { 
  TranslationProject, 
  TargetLanguageCode, 
  SubtitleCue, 
  VoiceSettings as IVoiceSettings, 
  SampleVideo 
} from './types';
import { SAMPLE_VIDEOS, VOICE_OPTIONS } from './data/constants';
import { playWebSpeechTTS } from './utils/audio';
import { Sparkles, RefreshCw, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [targetLanguage, setTargetLanguage] = useState<TargetLanguageCode>('my'); // Default Burmese
  const [customPrompt, setCustomPrompt] = useState<string>('');
  
  const [project, setProject] = useState<TranslationProject | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isGeneratingDub, setIsGeneratingDub] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isDubbingActive, setIsDubbingActive] = useState<boolean>(true);

  // Active Subtitle Cue based on current video timestamp
  const activeCue = project
    ? project.cues.find((cue) => currentTime >= cue.start && currentTime <= cue.end) || null
    : null;

  // Initial Voice Settings
  const [voiceSettings, setVoiceSettings] = useState<IVoiceSettings>({
    voiceId: 'kore-female',
    speed: 1.0,
    pitch: 1.0,
    originalVolume: 0.3,
    dubVolume: 1.0,
    emotion: 'natural',
  });

  const handleVoiceSettingsChange = (updated: Partial<IVoiceSettings>) => {
    setVoiceSettings((prev) => ({ ...prev, ...updated }));
  };

  // Load Sample Video
  const handleSelectSample = async (sample: SampleVideo) => {
    setIsProcessing(true);
    try {
      // Send sample request to API or load preloaded cues directly
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLanguage,
          sampleCues: sample.preloadedCues,
          customPrompt,
        }),
      });

      const data = await response.json();

      setProject({
        id: `project-${sample.id}`,
        title: sample.title,
        videoUrl: sample.videoUrl,
        videoMimeType: 'video/mp4',
        sourceLanguage: 'English',
        targetLanguage,
        status: 'ready',
        progress: 100,
        statusMessage: 'Translation & Subtitle sync complete!',
        cues: data.cues || sample.preloadedCues || [],
        voiceSettings,
        summary: data.summary || sample.description,
      });
    } catch (err) {
      console.error('Error loading sample:', err);
      // Fallback
      setProject({
        id: `project-${sample.id}`,
        title: sample.title,
        videoUrl: sample.videoUrl,
        videoMimeType: 'video/mp4',
        sourceLanguage: 'English',
        targetLanguage,
        status: 'ready',
        progress: 100,
        statusMessage: 'Ready',
        cues: sample.preloadedCues || [],
        voiceSettings,
        summary: sample.description,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Video File Upload
  const handleUploadFile = (file: File) => {
    setIsProcessing(true);
    const videoUrl = URL.createObjectURL(file);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;

      try {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoDataUrl: base64Data,
            targetLanguage,
            customPrompt,
          }),
        });

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to translate video');
        }

        setProject({
          id: `project-${Date.now()}`,
          title: file.name.replace(/\.[^/.]+$/, ''),
          videoUrl,
          videoMimeType: file.type || 'video/mp4',
          sourceLanguage: data.detectedLanguage || 'Detected Audio',
          targetLanguage,
          status: 'ready',
          progress: 100,
          statusMessage: 'AI Video Translation Complete!',
          cues: data.cues || [],
          voiceSettings,
          summary: data.summary,
        });
      } catch (err: any) {
        console.error('File translate error:', err);
        alert(err.message || 'Error processing video translation.');
      } finally {
        setIsProcessing(false);
      }
    };

    reader.readAsDataURL(file);
  };

  // Generate Full AI Voice Dubbing
  const handleGenerateFullDubbing = async () => {
    if (!project || project.cues.length === 0) return;
    setIsGeneratingDub(true);

    try {
      const activeVoice = VOICE_OPTIONS.find((v) => v.id === voiceSettings.voiceId) || VOICE_OPTIONS[0];

      // Combine full script text for dubbing
      const fullScript = project.cues.map((c) => c.translatedText).join(' ');

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: fullScript,
          voiceName: activeVoice.geminiVoiceName || 'Kore',
          targetLanguage,
        }),
      });

      const data = await response.json();

      if (data.success && data.audioBase64) {
        const audioUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
        setProject((prev) => (prev ? { ...prev, dubbedAudioUrl: audioUrl } : null));
        setIsDubbingActive(true);
      } else {
        throw new Error(data.error || 'TTS audio generation returned empty payload.');
      }
    } catch (err: any) {
      console.warn('Backend TTS failed, using Web Speech fallback', err);
      // Create synthesized web speech audio cue Playout
      const firstText = project.cues[0]?.translatedText || 'မင်္ဂလာပါ။';
      playWebSpeechTTS(firstText, targetLanguage, voiceSettings);
    } finally {
      setIsGeneratingDub(false);
    }
  };

  // Re-translate when target language changes if project exists
  const handleTargetLanguageChange = async (newLang: TargetLanguageCode) => {
    setTargetLanguage(newLang);
    if (project) {
      setIsProcessing(true);
      try {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetLanguage: newLang,
            customPrompt,
            sampleCues: project.cues,
          }),
        });

        const data = await response.json();
        setProject((prev) =>
          prev
            ? {
                ...prev,
                targetLanguage: newLang,
                cues: data.cues || prev.cues,
                dubbedAudioUrl: undefined, // reset old language dubbed audio
              }
            : null
        );
      } catch (err) {
        console.error('Language switch error:', err);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  // Update Cues from Editor
  const handleCueChange = (updatedCues: SubtitleCue[]) => {
    setProject((prev) => (prev ? { ...prev, cues: updatedCues } : null));
  };

  // Reset to Upload Screen
  const handleReset = () => {
    setProject(null);
    setCurrentTime(0);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* App Header */}
      <Header
        targetLanguage={targetLanguage}
        onTargetLanguageChange={handleTargetLanguageChange}
        onReset={handleReset}
        onExport={() => setIsExportOpen(true)}
        hasCues={!!project && project.cues.length > 0}
        isProcessing={isProcessing}
      />

      {/* Processing Loader Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto animate-pulse">
              <RefreshCw className="w-8 h-8 animate-spin" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">AI Transcribing & Translating...</h3>
              <p className="text-xs text-slate-400">
                Generating Myanmar Unicode subtitles, detecting speech timestamps & optimizing phonetics...
              </p>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full w-2/3 animate-pulse"></div>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {!project ? (
          /* State 1: Upload / Pick Sample View */
          <VideoUploader
            onSelectSample={handleSelectSample}
            onUploadFile={handleUploadFile}
            targetLanguage={targetLanguage}
            onTargetLanguageChange={handleTargetLanguageChange}
            customPrompt={customPrompt}
            onCustomPromptChange={setCustomPrompt}
            isProcessing={isProcessing}
          />
        ) : (
          /* State 2: Active Video Subtitle & Voice Dubbing Workspace */
          <div className="space-y-6">
            
            {/* Top Info Banner */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white line-clamp-1">{project.title}</h2>
                  <p className="text-xs text-slate-400 flex items-center space-x-2">
                    <span>Source: {project.sourceLanguage}</span>
                    <span>•</span>
                    <span className="text-amber-400 font-semibold">
                      Target: {targetLanguage === 'my' ? 'မြန်မာ (Burmese)' : targetLanguage.toUpperCase()}
                    </span>
                  </p>
                </div>
              </div>

              {project.summary && (
                <div className="text-xs text-slate-300 max-w-md bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 line-clamp-2">
                  <span className="font-semibold text-amber-400">Summary: </span>
                  {project.summary}
                </div>
              )}
            </div>

            {/* Main 2-Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Video Player & Voice Dub Settings (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                <VideoPlayerWithSubtitles
                  videoUrl={project.videoUrl}
                  cues={project.cues}
                  activeCue={activeCue}
                  currentTime={currentTime}
                  onTimeUpdate={setCurrentTime}
                  targetLanguage={targetLanguage}
                  voiceSettings={voiceSettings}
                  onVoiceSettingsChange={handleVoiceSettingsChange}
                  dubbedAudioUrl={project.dubbedAudioUrl}
                  isDubbingActive={isDubbingActive}
                  onToggleDubbing={() => setIsDubbingActive(!isDubbingActive)}
                />

                <VoiceSettings
                  voiceSettings={voiceSettings}
                  onVoiceSettingsChange={handleVoiceSettingsChange}
                  targetLanguage={targetLanguage}
                  onGenerateFullDubbing={handleGenerateFullDubbing}
                  isGeneratingDub={isGeneratingDub}
                  hasDubbedAudio={!!project.dubbedAudioUrl}
                />
              </div>

              {/* Right Column: Synchronized Subtitle & Script Editor (5 cols) */}
              <div className="lg:col-span-5">
                <SubtitleEditor
                  cues={project.cues}
                  activeCue={activeCue}
                  currentTime={currentTime}
                  onCueChange={handleCueChange}
                  onSeekToTime={setCurrentTime}
                  targetLanguage={targetLanguage}
                  isProcessing={isProcessing}
                />
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Export Modal */}
      {project && (
        <ExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          cues={project.cues}
          targetLanguage={targetLanguage}
          videoTitle={project.title}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-4 text-center text-xs text-slate-500">
        AI Video Translator & Burmese Voice Dubber • Powered by Google Gemini AI & Unicode Myanmar Text
      </footer>

    </div>
  );
}
