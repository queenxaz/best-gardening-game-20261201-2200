// audio.js — every sound is synthesized with WebAudio: no audio files, no
// network. A soft pentatonic garden tune loops quietly while you play.
let ctx = null;
let master = null;
let musicTimer = null;
let musicStep = 0;

// A wandering pentatonic melody, one soft pluck at a time.
const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 659, 784, 1047, 880, 784, 659, 587, 523];
const BASS = [131, 131, 175, 196, 175, 131, 110, 131];

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureCtx();
}

export function setMuted(muted) {
  if (master) master.gain.value = muted ? 0 : 0.5;
  if (muted) stopMusic();
  else startMusic();
}

function tone(freq, start, dur, type = 'sine', vol = 0.2) {
  const c = ensureCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, c.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.05);
}

function noiseBurst(start, dur, vol = 0.15, lowpass = 1200) {
  const c = ensureCtx();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = c.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(c.currentTime + start);
}

export function playSound(name) {
  if (!ensureCtx()) return;
  switch (name) {
    case 'plant':
      tone(420, 0, 0.12, 'triangle', 0.25);
      tone(630, 0.07, 0.14, 'triangle', 0.2);
      break;
    case 'water':
      noiseBurst(0, 0.35, 0.18, 900);
      tone(300, 0.05, 0.2, 'sine', 0.08);
      break;
    case 'hoe':
      noiseBurst(0, 0.12, 0.2, 500);
      tone(180, 0, 0.1, 'triangle', 0.15);
      break;
    case 'harvest':
      tone(660, 0, 0.12, 'sine', 0.22);
      tone(880, 0.08, 0.18, 'sine', 0.22);
      tone(1320, 0.16, 0.2, 'sine', 0.15);
      break;
    case 'coin':
      tone(988, 0, 0.1, 'square', 0.08);
      tone(1319, 0.07, 0.22, 'square', 0.08);
      break;
    case 'error':
      tone(160, 0, 0.18, 'sawtooth', 0.08);
      break;
    case 'pest':
      tone(900, 0, 0.06, 'square', 0.1);
      tone(1200, 0.06, 0.06, 'square', 0.1);
      break;
    case 'grow':
      tone(523, 0, 0.15, 'sine', 0.12);
      tone(659, 0.1, 0.15, 'sine', 0.12);
      tone(784, 0.2, 0.25, 'sine', 0.12);
      break;
    case 'season':
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.25, 'triangle', 0.18));
      break;
    case 'click':
      tone(700, 0, 0.05, 'triangle', 0.12);
      break;
    default:
      break;
  }
}

export function startMusic() {
  if (musicTimer || !ensureCtx()) return;
  musicTimer = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    const note = MELODY[musicStep % MELODY.length];
    const bass = BASS[Math.floor(musicStep / 2) % BASS.length];
    tone(note, 0, 0.5, 'sine', 0.05);
    if (musicStep % 2 === 0) tone(bass, 0, 0.9, 'sine', 0.04);
    musicStep += 1;
  }, 420);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
