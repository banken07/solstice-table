// audio.js — tiny WebAudio synth: card flips, strikes, blooms, fanfares.
// No audio files; every sound is a few oscillators. Starts muted until the
// first user gesture, as browsers require, and M toggles it.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  ctx = new AudioCtor();
  return ctx;
}

function tone(freq, start, duration, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

function sweep(from, to, start, duration, type = 'triangle', gain = 0.14) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.03);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export const sfx = {
  select() { tone(660, 0, 0.09, 'triangle', 0.08); },
  play() { sweep(420, 840, 0, 0.16, 'triangle', 0.12); tone(880, 0.08, 0.12, 'sine', 0.1); },
  guard() { tone(392, 0, 0.22, 'sine', 0.14); tone(523, 0.07, 0.24, 'sine', 0.12); },
  strike() { sweep(720, 180, 0, 0.2, 'sawtooth', 0.1); tone(140, 0.02, 0.18, 'square', 0.08); },
  hurt() { sweep(300, 140, 0, 0.24, 'square', 0.09); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.28, 'sine', 0.12)); },
  bloom() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.4, 'triangle', 0.14));
  },
  shatter() { sweep(1600, 300, 0, 0.3, 'square', 0.07); tone(1900, 0, 0.12, 'sine', 0.08); },
  month() { [440, 554, 659].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.12)); },
  endTurn() { tone(494, 0, 0.14, 'triangle', 0.1); tone(370, 0.1, 0.18, 'triangle', 0.1); },
  denied() { tone(196, 0, 0.16, 'square', 0.08); },
  win() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.14, 0.5, 'triangle', 0.15));
  },
  lose() {
    [659, 587, 523, 440, 349].forEach((f, i) => tone(f, i * 0.2, 0.55, 'sine', 0.13));
  },
};
