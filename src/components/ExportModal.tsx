import React, { useState } from 'react';
import { 
  X, Download, FileText, FileCode, CheckCircle, 
  Sparkles, Globe, Layers 
} from 'lucide-react';
import { SubtitleCue, TargetLanguageCode } from '../types';
import { generateSRT, generateVTT, downloadFile } from '../utils/subtitles';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  cues: SubtitleCue[];
  targetLanguage: TargetLanguageCode;
  videoTitle: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  cues,
  targetLanguage,
  videoTitle,
}) => {
  const [downloadedFormat, setDownloadedFormat] = useState<string | null>(null);

  if (!isOpen) return null;

  const sanitizeName = (title: string) => title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const baseFileName = sanitizeName(videoTitle || 'translated_video');

  const handleExportSRT = (useTranslated = true) => {
    const srtContent = generateSRT(cues, useTranslated);
    const suffix = useTranslated ? targetLanguage : 'original';
    downloadFile(srtContent, `${baseFileName}_${suffix}.srt`, 'text/plain;charset=utf-8');
    setDownloadedFormat(`SRT (${suffix})`);
  };

  const handleExportVTT = (useTranslated = true) => {
    const vttContent = generateVTT(cues, useTranslated);
    const suffix = useTranslated ? targetLanguage : 'original';
    downloadFile(vttContent, `${baseFileName}_${suffix}.vtt`, 'text/vtt;charset=utf-8');
    setDownloadedFormat(`VTT (${suffix})`);
  };

  const handleExportTranscript = () => {
    const textLines = cues.map((c, i) => {
      const langLabel = targetLanguage === 'my' ? 'Burmese (မြန်မာ)' : targetLanguage.toUpperCase();
      return `[${i + 1}] (${c.start.toFixed(1)}s - ${c.end.toFixed(1)}s) ${c.speaker || 'Speaker'}:\nOriginal: ${c.originalText}\n${langLabel}: ${c.translatedText}\n${c.burmesePhonetic ? `Phonetic: ${c.burmesePhonetic}\n` : ''}\n`;
    }).join('\n');

    downloadFile(textLines, `${baseFileName}_transcript.txt`, 'text/plain;charset=utf-8');
    setDownloadedFormat('Transcript (.txt)');
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(
      {
        title: videoTitle,
        targetLanguage,
        generatedAt: new Date().toISOString(),
        cues,
      },
      null,
      2
    );
    downloadFile(dataStr, `${baseFileName}_project.json`, 'application/json');
    setDownloadedFormat('JSON Project');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative text-slate-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Sparkles className="w-3 h-3" />
            <span>Export Subtitles & Transcript</span>
          </div>
          <h3 className="text-xl font-bold text-white">Download Translation Files</h3>
          <p className="text-xs text-slate-400">
            Export standard subtitle formats with full Unicode support for video editing or web publishing.
          </p>
        </div>

        {/* Export Options Grid */}
        <div className="space-y-3">
          
          {/* SRT Subtitle Download */}
          <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-xs">
                  SRT
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200">SubRip Subtitle (.srt)</h4>
                  <p className="text-[11px] text-slate-400">Standard subtitle format for Premiere, Final Cut, VLC</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => handleExportSRT(true)}
                className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Burmese (မြန်မာ) SRT
              </button>
              <button
                onClick={() => handleExportSRT(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                Original SRT
              </button>
            </div>
          </div>

          {/* WebVTT Download */}
          <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 font-bold text-xs">
                  VTT
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200">WebVTT Subtitle (.vtt)</h4>
                  <p className="text-[11px] text-slate-400">Optimized for HTML5 video players & websites</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => handleExportVTT(true)}
                className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Burmese (မြန်မာ) VTT
              </button>
              <button
                onClick={() => handleExportVTT(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                Original VTT
              </button>
            </div>
          </div>

          {/* Document Transcript & JSON */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleExportTranscript}
              className="p-3 bg-slate-950/80 hover:bg-slate-800 rounded-xl border border-slate-800 text-left transition-colors cursor-pointer space-y-1"
            >
              <div className="flex items-center text-xs font-bold text-slate-200">
                <FileText className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                Text Transcript
              </div>
              <p className="text-[10px] text-slate-400">Full dual language text document with phonetics</p>
            </button>

            <button
              onClick={handleExportJSON}
              className="p-3 bg-slate-950/80 hover:bg-slate-800 rounded-xl border border-slate-800 text-left transition-colors cursor-pointer space-y-1"
            >
              <div className="flex items-center text-xs font-bold text-slate-200">
                <FileCode className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                Project Backup
              </div>
              <p className="text-[10px] text-slate-400">JSON backup with cues and project settings</p>
            </button>
          </div>

        </div>

        {/* Confirmation Banner */}
        {downloadedFormat && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center text-xs text-emerald-300">
            <CheckCircle className="w-4 h-4 mr-2 text-emerald-400" />
            Downloaded {downloadedFormat} successfully!
          </div>
        )}

      </div>
    </div>
  );
};
