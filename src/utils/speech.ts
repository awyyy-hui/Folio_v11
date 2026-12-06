import { Capacitor, registerPlugin } from '@capacitor/core';
import type { SpeechAccent } from '../types/vocab';

export interface SpeakOptions {
  accent?: SpeechAccent;
  rate?: number;
}

interface FolioTtsPlugin {
  speak(options: { text: string; lang: string; rate: number }): Promise<void>;
  stop(): Promise<void>;
  openTtsSettings(): Promise<void>;
}

const FolioTts = registerPlugin<FolioTtsPlugin>('FolioTts');

let nativeTtsDisabled = false;

function normalizeSpeechOptions(options: SpeakOptions): {
  accent: SpeechAccent;
  rate: number;
} {
  const accent: SpeechAccent = options.accent ?? 'en-US';
  const rate =
    typeof options.rate === 'number' && Number.isFinite(options.rate)
      ? Math.max(0.6, Math.min(1.4, options.rate))
      : 0.94;
  return { accent, rate };
}

function reportNativeTtsError(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : '语音播放失败，请检查系统 TTS 引擎';
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('folio-tts-error', { detail: message }));
  }
  return message;
}

/** Web Speech fallback (works in Chrome, not in Android WebView). */
function speakWithWebSpeech(
  text: string,
  accent: SpeechAccent,
  rate: number,
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = accent;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voices = synth.getVoices();
    if (voices && voices.length > 0) {
      const preferred =
        voices.find((voice) => voice.lang === accent) ||
        voices.find((voice) => voice.lang.startsWith(accent)) ||
        voices.find((voice) => voice.lang.startsWith('en-US')) ||
        voices.find((voice) => voice.lang.startsWith('en-GB')) ||
        voices.find((voice) => voice.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;
    }

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

/**
 * Speaks a word or sentence.
 *
 * On Android WebView the Web Speech API is unavailable, so a tiny native
 * Capacitor plugin (FolioTts → Android TextToSpeech) is used instead. On the
 * web the browser's SpeechSynthesis remains the fallback.
 */
export function speakWord(word: string, options: SpeakOptions = {}): boolean {
  const text = typeof word === 'string' ? word.trim() : '';
  if (!text) return false;

  const { accent, rate } = normalizeSpeechOptions(options);

  if (Capacitor.isNativePlatform() && !nativeTtsDisabled) {
    void FolioTts.speak({ text, lang: accent, rate }).catch((error) => {
      nativeTtsDisabled = true;
      const message = reportNativeTtsError(error);
      // Missing-voice failures (no English voice pack / engine init failure)
      // get their own event so the app can point the user at system TTS
      // settings; the generic 'folio-tts-error' above is unchanged.
      if (
        typeof window !== 'undefined' &&
        /缺少英文语音包|系统语音引擎/.test(message)
      ) {
        window.dispatchEvent(
          new CustomEvent('folio-tts-missing-voice', { detail: message }),
        );
      }
      speakWithWebSpeech(text, accent, rate);
    });
    return true;
  }

  return speakWithWebSpeech(text, accent, rate);
}

/**
 * Opens the system text-to-speech settings (native only) so the user can
 * install a missing English voice pack. Returns false off-device; the
 * async open itself is fire-and-forget, so true only means "attempted".
 */
export function openTtsSettings(): boolean {
  if (!Capacitor.isNativePlatform()) return false;
  void FolioTts.openTtsSettings().catch(() => {
    // The settings page could not be opened; the caller already told the
    // user where to look, so there is nothing else to surface here.
  });
  return true;
}

/** Sentence/passage variant used by the AI sheets. */
export function speakText(text: string, options: SpeakOptions = {}): boolean {
  return speakWord(text, options);
}

export function stopSpeaking(): void {
  if (Capacitor.isNativePlatform()) {
    void FolioTts.stop().catch(() => {
      // Ignore stop failures.
    });
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}