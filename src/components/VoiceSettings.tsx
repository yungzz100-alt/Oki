import React, { useState } from 'react';
import { 
  Mic, Volume2, Sparkles, Play, RefreshCw, Sliders, 
  CheckCircle2, Radio, Zap, VolumeX 
} from 'lucide-react';
import { TargetLanguageCode, VoiceOption, VoiceSettings as IVoiceSettings } from '../types';
import { VOICE_OPTIONS } from '../data/constants';
import { playWebSpeechTTS, stopSpeechSynthesis } from '../utils/audio';

interface VoiceSettingsProps {
  voiceSettings: IVoiceSettings;
  onVoiceSettingsChange: (settings: Partial<IVoiceSettings>) => void;
  targetLanguage: TargetLanguageCode;
  onGenerateFullDubbing: () => void;
  isGeneratingDub: boolean;
  hasDubbedAudio: boolean;
}

export const VoiceSettings: React.FC<VoiceSettingsProps> = ({
  voiceSettings,
  onVoiceSettingsChange,
  targetLanguage,
  onGenerateFullDubbing,
  isGeneratingDub,
  hasDubbedAudio,
}) => {
  const [isPlayingTest, setIsPlayingTest] = useState(false);

  const activeVoice = VOICE_OPTIONS.find((v) => v.id === voiceSettings.voiceId) || VOICE_OPTIONS[0];

  const handleTestVoice = () => {
    setIsPlayingTest(true);
    const testPhrase = targetLanguage === 'my' 
      ? 'မင်္ဂလာပါ။ ဗီဒီယို ဘာသာပြန်ခြင်းနှင့် အသံသွင်းခြင်း စနစ်မှ ကြိုဆိုပါသည်။'
      : 'Hello! Welcome to the AI video translation and voice dubbing system.';

    playWebSpeechTTS(
      testPhrase,
      targetLanguage,
      { speed: voiceSettings.speed, pitch: voiceSettings.pitch, dubVolume: voiceSettings.dubVolume },
      () => setIsPlayingTest(false)
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">AI Voice Dubbing Engine</h3>
            <p className="text-xs text-slate-400">Select Burmese neural voice, speed & volume mix</p>
          </div>
        </div>

        {hasDubbedAudio && (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-400" />
            Voice Track Ready
          </span>
        )}
      </div>

      {/* Voice Selection Options */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
          Select Burmese AI Voice Model
        </label>

        <div className="grid grid-cols-1 gap-2.5">
          {VOICE_OPTIONS.map((voice) => {
            const isSelected = voiceSettings.voiceId === voice.id;

            return (
              <div
                key={voice.id}
                onClick={() => onVoiceSettingsChange({ voiceId: voice.id })}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-500/60 shadow-md shadow-amber-500/5'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500'
                        : 'border-slate-600 bg-slate-900'
                    }`}
                  >
                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-100 flex items-center space-x-1.5">
                      <span>{voice.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-amber-400 font-semibold uppercase">
                        {voice.gender}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{voice.tone}</p>
                  </div>
                </div>

                <span className="text-[10px] text-slate-500 font-mono">
                  Gemini Neural ({voice.geminiVoiceName})
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Speed, Pitch, Emotion Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
        
        {/* Speed Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-300">
            <span className="flex items-center">
              <Zap className="w-3.5 h-3.5 mr-1 text-amber-400" />
              Speech Speed:
            </span>
            <span className="font-mono text-amber-300">{voiceSettings.speed.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min={0.75}
            max={1.5}
            step={0.05}
            value={voiceSettings.speed}
            onChange={(e) => onVoiceSettingsChange({ speed: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-800 rounded appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        {/* Pitch Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-300">
            <span className="flex items-center">
              <Sliders className="w-3.5 h-3.5 mr-1 text-amber-400" />
              Voice Pitch:
            </span>
            <span className="font-mono text-amber-300">{voiceSettings.pitch.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={1.2}
            step={0.05}
            value={voiceSettings.pitch}
            onChange={(e) => onVoiceSettingsChange({ pitch: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-800 rounded appearance-none cursor-pointer accent-amber-500"
          />
        </div>

      </div>

      {/* Audio Mixer Sliders */}
      <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
          Audio Track Mixer
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Original Video Volume */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Original Soundtrack</span>
              <span className="font-mono text-slate-400">
                {Math.round(voiceSettings.originalVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={voiceSettings.originalVolume}
              onChange={(e) => onVoiceSettingsChange({ originalVolume: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded appearance-none cursor-pointer accent-slate-400"
            />
          </div>

          {/* Dubbed Voice Volume */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-amber-300 font-medium">
              <span>AI Burmese Voice Dub</span>
              <span className="font-mono text-amber-400">
                {Math.round(voiceSettings.dubVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={voiceSettings.dubVolume}
              onChange={(e) => onVoiceSettingsChange({ dubVolume: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded appearance-none cursor-pointer accent-amber-500"
            />
          </div>

        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
        
        {/* Sample Voice Test */}
        <button
          onClick={handleTestVoice}
          disabled={isPlayingTest}
          className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Volume2 className={`w-4 h-4 mr-2 ${isPlayingTest ? 'animate-bounce text-amber-400' : ''}`} />
          {isPlayingTest ? 'Playing Test...' : 'Audition Sample Voice'}
        </button>

        {/* Generate Full Audio Dub */}
        <button
          onClick={onGenerateFullDubbing}
          disabled={isGeneratingDub}
          className="w-full sm:flex-1 inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 transition-all shadow-lg shadow-amber-500/20 active:scale-95 cursor-pointer disabled:opacity-50"
        >
          {isGeneratingDub ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Generating AI Voice Dubbing Track...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Full Burmese Voice Track
            </>
          )}
        </button>

      </div>

    </div>
  );
};
