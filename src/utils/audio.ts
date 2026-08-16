import { SubtitleCue, VoiceSettings } from '../types';

let currentAudioContext: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!currentAudioContext || currentAudioContext.state === 'closed') {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    currentAudioContext = new AudioCtx({ sampleRate: 24000 });
  }
  if (currentAudioContext.state === 'suspended') {
    currentAudioContext.resume();
  }
  return currentAudioContext;
}

export function playWebSpeechTTS(
  text: string, 
  langCode = 'my', 
  settings?: Partial<VoiceSettings>,
  onEnd?: () => void
): SpeechSynthesisUtterance | null {
  if (!('speechSynthesis' in window)) {
    console.warn('Web Speech API is not supported in this browser.');
    return null;
  }

  window.speechSynthesis.cancel(); // stop any active speech

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Set language code (e.g. 'my' or 'my-MM')
  if (langCode === 'my') {
    utterance.lang = 'my-MM';
  } else if (langCode === 'th') {
    utterance.lang = 'th-TH';
  } else if (langCode === 'ja') {
    utterance.lang = 'ja-JP';
  } else if (langCode === 'zh') {
    utterance.lang = 'zh-CN';
  } else {
    utterance.lang = langCode;
  }

  if (settings) {
    if (settings.speed) utterance.rate = settings.speed;
    if (settings.pitch) utterance.pitch = settings.pitch;
    if (settings.dubVolume !== undefined) utterance.volume = settings.dubVolume;
  }

  // Try to find a matching voice from available synthesis voices
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = voices.find(v => v.lang.startsWith(langCode) || v.lang.toLowerCase().includes(langCode.toLowerCase()));
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  utterance.onerror = (e) => {
    console.warn('Speech synthesis utterance error:', e);
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopSpeechSynthesis() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Decodes base64 audio string (WAV or PCM) into an AudioBuffer
 */
export async function decodeBase64Audio(base64Data: string, ctx: AudioContext): Promise<AudioBuffer> {
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  try {
    // Try standard decodeAudioData
    return await ctx.decodeAudioData(bytes.buffer.slice(0));
  } catch (err) {
    // Fallback: If raw PCM 24kHz 16-bit
    console.log('Falling back to raw 16-bit PCM parser', err);
    const pcm16 = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, pcm16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < pcm16.length; i++) {
      channelData[i] = pcm16[i] / 32768.0;
    }
    return buffer;
  }
}

/**
 * Creates a playable Blob URL from base64 audio
 */
export function base64ToAudioUrl(base64Data: string, mimeType = 'audio/wav'): string {
  const binaryString = atob(base64Data);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}
