// Sound Swap — tiny synthesized sounds.
// One clear job: the bleeps. No audio files: every note is made by the
// Web Audio API, so the game stays self-contained and silent until the
// player has clicked (browsers block audio before a gesture).

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = !!value;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, startIn, dur, type, vol) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ac.currentTime + startIn);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, ac.currentTime + startIn + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startIn + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + startIn);
  osc.stop(ac.currentTime + startIn + dur + 0.05);
}

export function playClick() {
  tone(660, 0, 0.06, 'triangle', 0.06);
}

export function playCorrect() {
  tone(523.25, 0, 0.12, 'sine', 0.12);
  tone(659.25, 0.1, 0.12, 'sine', 0.12);
  tone(783.99, 0.2, 0.22, 'sine', 0.14);
}

export function playWrong() {
  tone(220, 0, 0.18, 'sawtooth', 0.06);
  tone(174, 0.12, 0.22, 'sawtooth', 0.06);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.25, 'sine', 0.12));
}
