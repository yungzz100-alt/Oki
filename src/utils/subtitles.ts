import { SubtitleCue } from '../types';

export function formatTimecode(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00:00,000';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const millis = Math.floor((seconds % 1) * 1000);

  const pad = (num: number, size = 2) => String(num).padStart(size, '0');
  const padMs = (num: number) => String(num).padStart(3, '0');

  return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${padMs(millis)}`;
}

export function formatShortTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const pad = (num: number) => String(num).padStart(2, '0');
  return `${pad(mins)}:${pad(secs)}`;
}

export function generateSRT(cues: SubtitleCue[], useTranslated = true): string {
  return cues
    .map((cue, index) => {
      const startTime = formatTimecode(cue.start);
      const endTime = formatTimecode(cue.end);
      const text = useTranslated ? cue.translatedText : cue.originalText;
      return `${index + 1}\n${startTime} --> ${endTime}\n${text}\n`;
    })
    .join('\n');
}

export function generateVTT(cues: SubtitleCue[], useTranslated = true): string {
  const header = 'WEBVTT\n\n';
  const body = cues
    .map((cue, index) => {
      const startTime = formatTimecode(cue.start).replace(',', '.');
      const endTime = formatTimecode(cue.end).replace(',', '.');
      const text = useTranslated ? cue.translatedText : cue.originalText;
      return `${index + 1}\n${startTime} --> ${endTime}\n${text}\n`;
    })
    .join('\n');
  return header + body;
}

export function downloadFile(content: string, fileName: string, contentType: string) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
