import React, { useRef, useState, useEffect } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, 
  Settings, Type, Subtitles, Volume1, Mic, Sparkles 
} from 'lucide-react';
import { SubtitleCue, TargetLanguageCode, VoiceSettings } from '../types';
import { formatShortTime } from '../utils/subtitles';

interface VideoPlayerWithSubtitlesProps {
  videoUrl: string;
  cues: SubtitleCue[];
  activeCue: SubtitleCue | null;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  targetLanguage: TargetLanguageCode;
  voiceSettings: VoiceSettings;
  onVoiceSettingsChange: (settings: Partial<VoiceSettings>) => void;
  dubbedAudioUrl?: string;
  isDubbingActive: boolean;
  onToggleDubbing: () => void;
}

export const VideoPlayerWithSubtitles: React.FC<VideoPlayerWithSubtitlesProps> = ({
  videoUrl,
  cues,
  activeCue,
  currentTime,
  onTimeUpdate,
  targetLanguage,
  voiceSettings,
  onVoiceSettingsChange,
  dubbedAudioUrl,
  isDubbingActive,
  onToggleDubbing,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const dubbedAudioRef = useRef<HTMLAudioElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [videoVolume, setVideoVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showDualSubtitles, setShowDualSubtitles] = useState(true);
  const [showPhonetics, setShowPhonetics] = useState(true);
  const [subtitleSize, setSubtitleSize] = useState<'sm' | 'md' | 'lg'>('md');

  // Handle Play/Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      if (dubbedAudioRef.current) dubbedAudioRef.current.pause();
    } else {
      videoRef.current.play();
      if (dubbedAudioRef.current && isDubbingActive) dubbedAudioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Sync Video Time with Subtitle Cue calculations and Dubbed Audio
  const handleVideoTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      onTimeUpdate(time);

      // Keep dubbed audio synced within 0.15s tolerance
      if (dubbedAudioRef.current && isDubbingActive) {
        if (Math.abs(dubbedAudioRef.current.currentTime - time) > 0.2) {
          dubbedAudioRef.current.currentTime = time;
        }
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  // Handle Seek Bar
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = targetTime;
      onTimeUpdate(targetTime);
      if (dubbedAudioRef.current) {
        dubbedAudioRef.current.currentTime = targetTime;
      }
    }
  };

  // Handle Video Volume
  const handleVideoVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVideoVolume(vol);
    if (videoRef.current) {
      videoRef.current.volume = vol;
    }
    onVoiceSettingsChange({ originalVolume: vol });
  };

  // Fullscreen
  const handleToggleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoRef.current.parentElement?.requestFullscreen();
      }
    }
  };

  // Font size mapping
  const sizeClasses = {
    sm: 'text-sm sm:text-base py-1 px-3',
    md: 'text-base sm:text-xl py-1.5 px-4',
    lg: 'text-lg sm:text-2xl py-2 px-5',
  };

  // Sync volumes to DOM elements
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = voiceSettings.originalVolume;
      setVideoVolume(voiceSettings.originalVolume);
    }
    if (dubbedAudioRef.current) {
      dubbedAudioRef.current.volume = voiceSettings.dubVolume;
    }
  }, [voiceSettings.originalVolume, voiceSettings.dubVolume]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl space-y-0">
      
      {/* Video Canvas Container */}
      <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden group">
        <video
          ref={videoRef}
          src={videoUrl}
          onTimeUpdate={handleVideoTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
          onClick={togglePlay}
          className="w-full h-full object-contain cursor-pointer"
        />

        {/* Synchronized Dubbed Audio Element */}
        {dubbedAudioUrl && (
          <audio
            ref={dubbedAudioRef}
            src={dubbedAudioUrl}
            volume={voiceSettings.dubVolume}
          />
        )}

        {/* Live Subtitle Overlay */}
        {activeCue && (
          <div className="absolute bottom-12 left-4 right-4 text-center pointer-events-none flex flex-col items-center justify-end z-20 space-y-1">
            
            {/* Dual Subtitle: Original Source Text */}
            {showDualSubtitles && activeCue.originalText && (
              <div className="bg-slate-950/80 backdrop-blur-md text-slate-300 rounded-lg text-xs sm:text-sm font-medium px-3 py-1 max-w-2xl border border-slate-800/80 shadow-lg">
                {activeCue.originalText}
              </div>
            )}

            {/* Target Language Subtitle (Burmese / Selected Language) */}
            <div className={`bg-slate-950/90 text-amber-300 font-bold rounded-xl shadow-2xl max-w-3xl border border-amber-500/30 ${sizeClasses[subtitleSize]}`}>
              <div className="leading-snug tracking-wide">
                {activeCue.translatedText}
              </div>

              {/* Optional Phonetic Pronunciation Guide for Burmese */}
              {showPhonetics && targetLanguage === 'my' && activeCue.burmesePhonetic && (
                <div className="text-[10px] sm:text-xs text-slate-400 font-normal italic mt-0.5">
                  Phonetic: {activeCue.burmesePhonetic}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Center Big Play Button Overlay on Pause */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[2px] transition-all cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-2xl transform hover:scale-110 transition-transform">
              <Play className="w-8 h-8 fill-current ml-1" />
            </div>
          </button>
        )}
      </div>

      {/* Video Custom Controls Toolbar */}
      <div className="bg-slate-950 px-4 py-3 border-t border-slate-800 space-y-3">
        
        {/* Timeline Seek Bar */}
        <div className="flex items-center space-x-3">
          <span className="text-xs font-mono text-slate-400 w-12 text-right">
            {formatShortTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <span className="text-xs font-mono text-slate-400 w-12">
            {formatShortTime(duration)}
          </span>
        </div>

        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-slate-300">
          
          {/* Play/Pause & Volume */}
          <div className="flex items-center space-x-3">
            <button
              onClick={togglePlay}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            {/* Original Audio Volume */}
            <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-xs">
              <Volume2 className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400 font-medium hidden sm:inline">Original:</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={videoVolume}
                onChange={handleVideoVolumeChange}
                className="w-16 h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* AI Voice Dub Volume / Toggle */}
            {dubbedAudioUrl && (
              <button
                onClick={onToggleDubbing}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isDubbingActive
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>AI Voice Dub {isDubbingActive ? 'ON' : 'OFF'}</span>
              </button>
            )}
          </div>

          {/* Subtitle Customization Toggles */}
          <div className="flex items-center space-x-2">
            
            {/* Dual Subtitles Toggle */}
            <button
              onClick={() => setShowDualSubtitles(!showDualSubtitles)}
              title="Toggle Dual Subtitles (Original + Translation)"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showDualSubtitles
                  ? 'bg-slate-800 text-amber-300 border-amber-500/40'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              Dual Subs
            </button>

            {/* Phonetic Pronunciation Guide Toggle for Burmese */}
            {targetLanguage === 'my' && (
              <button
                onClick={() => setShowPhonetics(!showPhonetics)}
                title="Toggle Phonetic Guide"
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  showPhonetics
                    ? 'bg-slate-800 text-amber-300 border-amber-500/40'
                    : 'bg-slate-900 text-slate-500 border-slate-800'
                }`}
              >
                Phonetics
              </button>
            )}

            {/* Subtitle Font Size Picker */}
            <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-[11px] font-semibold">
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() => setSubtitleSize(sz)}
                  className={`px-2 py-1 rounded cursor-pointer uppercase ${
                    subtitleSize === sz
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            {/* Fullscreen */}
            <button
              onClick={handleToggleFullscreen}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
            >
              <Maximize className="w-4 h-4" />
            </button>

          </div>

        </div>

      </div>
    </div>
  );
};
