import React, { useState } from 'react';
import { 
  Plus, Trash2, Play, Volume2, Edit3, Search, Clock, 
  Sparkles, Check, ArrowUpRight, Copy, CheckCircle 
} from 'lucide-react';
import { SubtitleCue, TargetLanguageCode } from '../types';
import { formatShortTime } from '../utils/subtitles';
import { playWebSpeechTTS } from '../utils/audio';

interface SubtitleEditorProps {
  cues: SubtitleCue[];
  activeCue: SubtitleCue | null;
  currentTime: number;
  onCueChange: (updatedCues: SubtitleCue[]) => void;
  onSeekToTime: (seconds: number) => void;
  targetLanguage: TargetLanguageCode;
  isProcessing: boolean;
}

export const SubtitleEditor: React.FC<SubtitleEditorProps> = ({
  cues,
  activeCue,
  currentTime,
  onCueChange,
  onSeekToTime,
  targetLanguage,
  isProcessing,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [playingCueId, setPlayingCueId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredCues = cues.filter(
    (cue) =>
      cue.originalText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cue.translatedText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cue.speaker && cue.speaker.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleTextChange = (id: string, field: 'originalText' | 'translatedText' | 'burmesePhonetic', value: string) => {
    const updated = cues.map((cue) => (cue.id === id ? { ...cue, [field]: value } : cue));
    onCueChange(updated);
  };

  const handleTimeChange = (id: string, field: 'start' | 'end', value: number) => {
    const updated = cues.map((cue) => (cue.id === id ? { ...cue, [field]: value } : cue));
    onCueChange(updated);
  };

  const handleAddCue = () => {
    const lastCue = cues[cues.length - 1];
    const newStart = lastCue ? lastCue.end + 0.5 : 0;
    const newCue: SubtitleCue = {
      id: `cue-${Date.now()}`,
      start: newStart,
      end: newStart + 3.5,
      speaker: 'Speaker 1',
      originalText: 'New phrase',
      translatedText: targetLanguage === 'my' ? 'စကားစုသစ်' : 'New phrase',
      burmesePhonetic: targetLanguage === 'my' ? 'Sa kar su thit' : '',
    };
    onCueChange([...cues, newCue]);
  };

  const handleDeleteCue = (id: string) => {
    onCueChange(cues.filter((cue) => cue.id !== id));
  };

  const handlePreviewSpeech = (cue: SubtitleCue) => {
    setPlayingCueId(cue.id);
    playWebSpeechTTS(cue.translatedText, targetLanguage, { speed: 0.95 }, () => {
      setPlayingCueId(null);
    });
  };

  const handleCopyText = (cue: SubtitleCue) => {
    navigator.clipboard.writeText(cue.translatedText);
    setCopiedId(cue.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
      
      {/* Section Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center">
            <Edit3 className="w-4 h-4 mr-2 text-amber-400" />
            Synchronized Subtitle & Script Editor
          </h3>
          <p className="text-xs text-slate-400">
            {cues.length} timed phrases • Edit Burmese script, fine-tune timestamps, or audition voices
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search transcript..."
              className="bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50 w-40 sm:w-48 placeholder-slate-600"
            />
          </div>

          {/* Add Cue Button */}
          <button
            onClick={handleAddCue}
            className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Phrase
          </button>
        </div>
      </div>

      {/* Cues List */}
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
        {filteredCues.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            No subtitle phrases match your search.
          </div>
        ) : (
          filteredCues.map((cue, idx) => {
            const isActive = activeCue?.id === cue.id;

            return (
              <div
                key={cue.id}
                className={`p-4 rounded-xl border transition-all duration-200 space-y-2.5 ${
                  isActive
                    ? 'bg-amber-500/10 border-amber-500/50 shadow-md shadow-amber-500/5'
                    : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                {/* Top Row: Timestamps, Speaker, Controls */}
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center space-x-2">
                    {/* Timestamp Jump Button */}
                    <button
                      onClick={() => onSeekToTime(cue.start)}
                      className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      <span>
                        {formatShortTime(cue.start)} - {formatShortTime(cue.end)}
                      </span>
                    </button>

                    {/* Speaker Badge */}
                    <span className="text-[10px] text-slate-400 font-medium px-2 py-0.5 bg-slate-900 border border-slate-800 rounded">
                      {cue.speaker || `Speaker ${idx + 1}`}
                    </span>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center space-x-1">
                    {/* Play Voice Preview */}
                    <button
                      onClick={() => handlePreviewSpeech(cue)}
                      title="Audition Burmese AI Voice"
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        playingCueId === cue.id
                          ? 'bg-amber-500 text-slate-950 animate-pulse'
                          : 'text-slate-400 hover:text-amber-300 hover:bg-slate-800'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Copy Text */}
                    <button
                      onClick={() => handleCopyText(cue)}
                      title="Copy Translated Text"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      {copiedId === cue.id ? (
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteCue(cue.id)}
                      title="Delete Phrase"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subtitle Text Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  
                  {/* Original Text Field */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Original Audio
                    </label>
                    <textarea
                      value={cue.originalText}
                      onChange={(e) => handleTextChange(cue.id, 'originalText', e.target.value)}
                      rows={2}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 focus:outline-none focus:border-slate-600 resize-none"
                    />
                  </div>

                  {/* Translated Text Field (Burmese / Target Language) */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center justify-between">
                      <span>{targetLanguage === 'my' ? 'မြန်မာဘာသာ (Burmese)' : 'Translated Subtitle'}</span>
                      {targetLanguage === 'my' && (
                        <span className="text-[9px] text-amber-500/80 font-normal">Unicode Myanmar</span>
                      )}
                    </label>
                    <textarea
                      value={cue.translatedText}
                      onChange={(e) => handleTextChange(cue.id, 'translatedText', e.target.value)}
                      rows={2}
                      className="w-full bg-slate-900 border border-amber-500/30 font-bold text-amber-200 rounded-lg p-2 text-sm focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                    />
                  </div>

                </div>

                {/* Phonetic Pronunciation Guide for Burmese */}
                {targetLanguage === 'my' && (
                  <div className="pt-0.5">
                    <input
                      type="text"
                      value={cue.burmesePhonetic || ''}
                      onChange={(e) => handleTextChange(cue.id, 'burmesePhonetic', e.target.value)}
                      placeholder="Burmese Phonetic pronunciation guide (e.g. Chet chin video bar thar pyan...)"
                      className="w-full bg-slate-900/50 border border-slate-800/80 rounded-lg px-2.5 py-1 text-[11px] text-slate-400 focus:outline-none focus:border-slate-700 italic"
                    />
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
