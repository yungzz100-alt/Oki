import React from 'react';
import { Video, Languages, Sparkles, Volume2, Download, RotateCcw } from 'lucide-react';
import { TargetLanguageCode } from '../types';
import { SUPPORTED_LANGUAGES } from '../data/constants';

interface HeaderProps {
  targetLanguage: TargetLanguageCode;
  onTargetLanguageChange: (lang: TargetLanguageCode) => void;
  onReset: () => void;
  onExport: () => void;
  hasCues: boolean;
  isProcessing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  targetLanguage,
  onTargetLanguageChange,
  onReset,
  onExport,
  hasCues,
  isProcessing,
}) => {
  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === targetLanguage);

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Video className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                AI Video Translator
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <Sparkles className="w-3 h-3 mr-1 text-amber-400" />
                Burmese & Voice Dub
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Multilingual video transcription, Myanmar subtitle sync & AI voice dubbing
            </p>
          </div>
        </div>

        {/* Controls Right */}
        <div className="flex items-center space-x-3">
          {/* Language Selector */}
          <div className="relative flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
            <Languages className="w-4 h-4 ml-2 mr-1.5 text-slate-400" />
            <select
              value={targetLanguage}
              onChange={(e) => onTargetLanguageChange(e.target.value as TargetLanguageCode)}
              disabled={isProcessing}
              className="bg-transparent text-sm text-slate-200 font-medium focus:outline-none pr-2 py-1 cursor-pointer disabled:opacity-50"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                  {lang.flag} {lang.name} ({lang.nativeName})
                </option>
              ))}
            </select>
            {targetLanguage === 'my' && (
              <span className="ml-1 mr-1 px-1.5 py-0.5 text-[10px] font-bold bg-amber-500 text-slate-950 rounded">
                MY
              </span>
            )}
          </div>

          {/* Export Button */}
          {hasCues && (
            <button
              onClick={onExport}
              className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-sm font-medium bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Export
            </button>
          )}

          {/* Reset Project Button */}
          {hasCues && (
            <button
              onClick={onReset}
              title="Reset Video & Start New"
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
