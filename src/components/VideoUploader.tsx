import React, { useState, useRef } from 'react';
import { Upload, Video, Camera, Sparkles, Film, ArrowRight, Play, CheckCircle2 } from 'lucide-react';
import { TargetLanguageCode, SampleVideo } from '../types';
import { SAMPLE_VIDEOS, SUPPORTED_LANGUAGES } from '../data/constants';

interface VideoUploaderProps {
  onSelectSample: (sample: SampleVideo) => void;
  onUploadFile: (file: File) => void;
  targetLanguage: TargetLanguageCode;
  onTargetLanguageChange: (lang: TargetLanguageCode) => void;
  customPrompt: string;
  onCustomPromptChange: (prompt: string) => void;
  isProcessing: boolean;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({
  onSelectSample,
  onUploadFile,
  targetLanguage,
  onTargetLanguageChange,
  customPrompt,
  onCustomPromptChange,
  isProcessing,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/') || file.type.startsWith('audio/')) {
        onUploadFile(file);
      } else {
        alert('Please select a valid video or audio file.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadFile(e.target.files[0]);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-6 px-4">
      {/* Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Multilingual Video Translation & Voice Dubbing</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Translate Videos into Burmese (မြန်မာ) & AI Neural Voice Tracks
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Upload your video or choose a sample to automatically transcribe, generate high-precision Myanmar Unicode subtitles, and dub audio with natural Burmese AI voices.
          </p>

          {/* Target Language Selection Grid */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Target Language:</span>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_LANGUAGES.slice(0, 6).map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => onTargetLanguageChange(lang.code)}
                  className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    targetLanguage === lang.code
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                      : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700'
                  }`}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.name}</span>
                  {lang.isFeatured && (
                    <span className="ml-1 text-[10px] bg-amber-400/30 text-amber-900 px-1 rounded font-bold">
                      Popular
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Upload Dropzone & Options */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Drag & Drop Area */}
        <div className="lg:col-span-2">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[300px] relative bg-slate-900/40 backdrop-blur-sm ${
              isDragging
                ? 'border-amber-400 bg-amber-500/10 scale-[1.01]'
                : 'border-slate-700 hover:border-slate-500 hover:bg-slate-900/60'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="video/*,audio/*"
              className="hidden"
            />
            
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4 shadow-lg">
              <Upload className="w-8 h-8" />
            </div>

            <h3 className="text-lg font-bold text-slate-100 mb-1">
              Drop your video file here or click to browse
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mb-4">
              Supports MP4, WebM, MOV, AVI, MP3 audio formats (up to 50MB recommended)
            </p>

            <div className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-md">
              <Film className="w-4 h-4 mr-2" />
              Select Video File
            </div>
          </div>
        </div>

        {/* Right Column: Custom Translation Prompt & Instructions */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center">
              <Sparkles className="w-4 h-4 mr-2 text-amber-400" />
              Translation Preferences
            </h3>
            
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Special Context or Terminology (Optional)
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => onCustomPromptChange(e.target.value)}
                placeholder="e.g. Focus on formal Burmese terms for business, or explain technical AI acronyms..."
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50 resize-none placeholder-slate-600"
              />
            </div>

            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-1.5 text-xs text-slate-400">
              <div className="font-semibold text-slate-300 flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
                Key Features Included:
              </div>
              <ul className="list-disc list-inside space-y-1 pl-1 text-[11px]">
                <li>Myanmar Unicode font subtitle rendering</li>
                <li>Phonetic pronunciation guide for Burmese</li>
                <li>AI Neural Voice Dubbing with speed & pitch control</li>
                <li>Export SRT, WebVTT & Burmese Transcript</li>
              </ul>
            </div>
          </div>
        </div>

      </div>

      {/* Sample Videos Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-100 flex items-center">
            <Film className="w-5 h-5 mr-2 text-amber-400" />
            Or Try a Sample Video (Instant Demo)
          </h3>
          <span className="text-xs text-slate-400">No upload required • Pre-synced translations</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SAMPLE_VIDEOS.map((sample) => (
            <div
              key={sample.id}
              onClick={() => onSelectSample(sample)}
              className="group bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-xl hover:shadow-amber-500/5 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-video overflow-hidden bg-slate-950">
                  <img
                    src={sample.thumbnailUrl}
                    alt={sample.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                  
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900/90 text-amber-400 border border-amber-500/30">
                      {sample.category}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-950/80 text-slate-300">
                      {sample.duration}s
                    </span>
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950/40">
                    <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-1.5">
                  <h4 className="font-bold text-slate-100 group-hover:text-amber-400 transition-colors text-sm line-clamp-1">
                    {sample.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {sample.description}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-1 flex items-center justify-between border-t border-slate-800/60 mt-2">
                <span className="text-[11px] text-amber-400 font-medium">
                  Translate to {targetLanguage === 'my' ? 'မြန်မာ (Burmese)' : targetLanguage.toUpperCase()}
                </span>
                <span className="text-xs text-slate-300 font-semibold group-hover:translate-x-1 transition-transform flex items-center">
                  Try Now <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
