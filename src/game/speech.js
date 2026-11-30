export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
if (canSpeak) window.speechSynthesis.getVoices();

export function speak(text, { onEnd, onError } = {}) {
  if (!canSpeak) {
    onError?.();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices().filter((v) => v.lang.startsWith('en'));
  u.voice = voices.find((v) => /en.GB/.test(v.lang)) ?? voices.find((v) => /en.US/.test(v.lang)) ?? voices[0] ?? null;
  u.lang = u.voice?.lang ?? 'en-GB';
  u.rate = 0.88;
  u.onend = () => onEnd?.();
  u.onerror = (e) => (e.error === 'canceled' || e.error === 'interrupted' ? onEnd?.() : onError?.());
  synth.speak(u);
}
export const stopSpeaking = () => canSpeak && window.speechSynthesis.cancel();
