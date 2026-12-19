// Classroom TV Web Audio Synthesizer & Calm Mic Meter v7.3.0: Zero-Byte Chimes, Focus Music Box & Race-Proof Mic Teardown
export const TV_SOUND_PREF_KEY = 'edu_star_sound_muted';

const FOCUS_PENTATONIC_HZ = [
  523.25, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25,
  587.33, 659.25, 783.99, 523.25, 659.25, 880.0, 783.99, 523.25,
];

let sharedAudioCtx = null;
let focusTimerId = null;
let focusStepIdx = 0;
const activeFocusNodes = new Set();

export function readTvSoundMuted(storage = globalThis.localStorage) {
  try { return storage?.getItem?.(TV_SOUND_PREF_KEY) === '1'; } catch { return false; }
}

export function writeTvSoundMuted(muted, storage = globalThis.localStorage) {
  try {
    if (muted) storage?.setItem?.(TV_SOUND_PREF_KEY, '1');
    else storage?.removeItem?.(TV_SOUND_PREF_KEY);
  } catch { /* ignore private browsing quota */ }
  if (muted) stopFocusMusic();
  return Boolean(muted);
}

function ensureAudioCtx() {
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') sharedAudioCtx = new AC();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume().catch(() => {});
    return sharedAudioCtx;
  } catch { return null; }
}

export function playTvChime(kind = 'win', muted = false) {
  if (muted) return false;
  try {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    const notes = kind === 'ting'
      ? [1318.5, 1975.5]
      : kind === 'win'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'alarm'
          ? [880, 659.25, 880]
          : [587.33];
    const step = kind === 'ting' ? 0.065 : 0.1;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = kind === 'ting' && i === 0 ? 'sine' : 'triangle';
      const t0 = ctx.currentTime + i * step;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.25);
    });
    return true;
  } catch { return false; }
}

function playMusicBoxNote(freq) {
  try {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const oscMain = ctx.createOscillator(), oscHarm = ctx.createOscillator(), gain = ctx.createGain(), harmGain = ctx.createGain();
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, t0);
    oscHarm.type = 'triangle';
    oscHarm.frequency.setValueAtTime(freq * 2, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.042, t0 + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.25);
    harmGain.gain.setValueAtTime(0.22, t0);

    oscMain.connect(gain);
    oscHarm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(ctx.destination);

    const bundle = { oscMain, oscHarm, gain };
    activeFocusNodes.add(bundle);
    oscMain.onended = () => {
      activeFocusNodes.delete(bundle);
      try { oscMain.disconnect(); oscHarm.disconnect(); gain.disconnect(); } catch { /* noop */ }
    };
    oscMain.start(t0);
    oscHarm.start(t0);
    oscMain.stop(t0 + 1.28);
    oscHarm.stop(t0 + 0.62);
  } catch { /* ignore headless/blocked audio context */ }
}

export function isFocusMusicPlaying() { return focusTimerId !== null; }

export function stopFocusMusic() {
  if (focusTimerId !== null) { clearInterval(focusTimerId); focusTimerId = null; }
  for (const b of activeFocusNodes) {
    try { b.oscMain.stop(); } catch { /* noop */ }
    try { b.oscHarm.stop(); } catch { /* noop */ }
    try { b.oscMain.disconnect(); b.oscHarm.disconnect(); b.gain.disconnect(); } catch { /* noop */ }
  }
  activeFocusNodes.clear();
}

export function startFocusMusic(muted = false, shouldContinue = null) {
  stopFocusMusic();
  if (muted) return false;
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && !ensureAudioCtx()) return false;
  focusStepIdx = 0;
  playMusicBoxNote(FOCUS_PENTATONIC_HZ[focusStepIdx++ % FOCUS_PENTATONIC_HZ.length]);
  focusTimerId = setInterval(() => {
    if (typeof shouldContinue === 'function' && !shouldContinue()) { stopFocusMusic(); return; }
    playMusicBoxNote(FOCUS_PENTATONIC_HZ[focusStepIdx++ % FOCUS_PENTATONIC_HZ.length]);
  }, 950);
  return true;
}

export function toggleFocusMusic(muted = false, shouldContinue = null) {
  if (isFocusMusicPlaying()) { stopFocusMusic(); return false; }
  return startFocusMusic(muted, shouldContinue);
}

export function stopAllTvAudio() { stopFocusMusic(); }

export function getTvAudioDebugState() {
  return { focusPlaying: focusTimerId !== null, activeNodes: activeFocusNodes.size };
}

export function createCalmMicController({ container, isKeepAlive, getMuted, onStateChange, showToast }) {
  let micStream = null, micCtx = null, micRaf = null, reqSeq = 0, pending = false;
  let noiseDb = 0, calmTicks = 0, quietStars = 0;
  const checkAlive = () => (typeof isKeepAlive === 'function' ? isKeepAlive() : document.body.contains(container));

  function stopMic() {
    reqSeq++;
    pending = false;
    if (micRaf) { cancelAnimationFrame(micRaf); micRaf = null; }
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
    if (micCtx) { try { micCtx.close(); } catch { /* noop */ } micCtx = null; }
  }

  async function toggleMic() {
    if (micStream) { stopMic(); onStateChange(); return; }
    if (pending) return;
    pending = true;
    const mySeq = ++reqSeq;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      pending = false;
      if (mySeq !== reqSeq || !checkAlive()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) { stream.getTracks().forEach((t) => t.stop()); return; }
      micStream = stream;
      micCtx = new AC();
      const src = micCtx.createMediaStreamSource(micStream), analyser = micCtx.createAnalyser();
      analyser.fftSize = 256; src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        if (!micStream || mySeq !== reqSeq || !checkAlive()) { stopMic(); return; }
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
        noiseDb = Math.min(100, Math.round(Math.sqrt(sum / buf.length) * 320));
        if (noiseDb < 35 && ++calmTicks % 600 === 0) { quietStars++; playTvChime('win', getMuted()); }
        const bar = container.querySelector('#tv-noise-bar'), badge = container.querySelector('#tv-noise-lbl');
        if (bar && badge) { bar.value = noiseDb; badge.textContent = noiseDb < 38 ? `Lớp rất trật tự (${quietStars} Sao yên lặng)` : noiseDb < 68 ? 'Hơi rì rầm rồi nhé…' : 'Cô mời cả lớp giữ trật tự nào!'; }
        micRaf = requestAnimationFrame(loop);
      };
      onStateChange();
      micRaf = requestAnimationFrame(loop);
    } catch {
      pending = false;
      if (mySeq === reqSeq) showToast('Trình duyệt chưa cấp quyền Micro — Cô vẫn dùng Đồng hồ, Nhạc tập trung & Bảng Sao bình thường nhé!');
    }
  }
  return { stopMic, toggleMic, getState: () => ({ micOn: Boolean(micStream), noiseDb, quietStars }) };
}
