// Sound Swap — boot and wiring.
// One clear job: start the game, wire the buttons and keys to the rules,
// run the round clock, and remember the best score. Screenshot mode
// (?shot=...&seed=N) stages a frozen scene and never starts the clock.

import {
  newGame,
  submitGuess,
  useHint,
  tick,
  advance,
  PHASE_HOWTO,
  PHASE_PLAY,
  PHASE_FEEDBACK,
  PHASE_END,
  ROUND_COUNT,
} from './game.js';
import { renderScreen, updateTimer, syncBoxes } from './render.js';
import { bindKeys } from './input.js';
import { stageShot } from './shots.js';
import { playClick, playCorrect, playWrong, playWin } from './sound.js';

const BEST_KEY = 'sound-swap-best';

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Private mode or file:// without storage: best score just won't stick.
  }
}

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7) || 7;
const isShot = !!shot;

let state = { phase: PHASE_HOWTO };
let best = loadBest();
let autoTimer = null;
let focusRef = { active: 0 };

function clearAuto() {
  if (autoTimer) {
    clearTimeout(autoTimer);
    autoTimer = null;
  }
}

function render() {
  renderScreen(app, state, actions, best);
}

function scheduleAuto() {
  if (isShot) return;
  clearAuto();
  autoTimer = setTimeout(() => {
    autoTimer = null;
    doNext();
  }, 2400);
}

function doNext() {
  clearAuto();
  advance(state);
  if (state.phase === PHASE_END) {
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
    if (state.solved >= ROUND_COUNT) playWin();
  }
  render();
}

function focusBox(i) {
  const el = document.querySelector(`.letter-box[data-box="${i}"]`);
  if (el) el.focus();
}

const actions = {
  onStart() {
    playClick();
    state = newGame((Date.now() % 2147483647) || 1);
    render();
  },
  onAgain() {
    playClick();
    state = newGame((Date.now() % 2147483647) || 1);
    render();
  },
  onSubmit() {
    if (state.phase !== PHASE_PLAY) return;
    if (!state.typed[0] || !state.typed[1]) return;
    const result = submitGuess(state);
    if (result === 'correct') {
      playCorrect();
      render();
      scheduleAuto();
    } else if (result === 'wrong') {
      playWrong();
      render();
    }
  },
  onHint() {
    if (useHint(state)) {
      playClick();
      render();
    }
  },
  onNext() {
    doNext();
  },
  onRetry() {
    state.phase = PHASE_PLAY;
    state.feedback = null;
    render();
  },
  onType(letter, focus) {
    if (state.phase !== PHASE_PLAY) return;
    let box = focus.active;
    if (box === 0 && state.hintLetter !== null) box = 1;
    state.typed[box] = letter;
    syncBoxes(state);
    playClick();
    if (box === 0 && !state.typed[1]) {
      focus.active = 1;
      focusBox(1);
    }
  },
  onBackspace(focus) {
    if (state.phase !== PHASE_PLAY) return;
    const box = focus.active;
    if (box === 0 && state.hintLetter !== null) {
      if (state.typed[1]) {
        state.typed[1] = '';
        focus.active = 1;
        focusBox(1);
      }
      syncBoxes(state);
      return;
    }
    if (state.typed[box]) {
      state.typed[box] = '';
    } else if (box === 1) {
      focus.active = 0;
      focusBox(0);
    }
    syncBoxes(state);
  },
  onAlpha(letter) {
    if (state.phase !== PHASE_PLAY) return;
    if (letter === 'BACKSPACE') {
      actions.onBackspace(focusRef);
      return;
    }
    actions.onType(letter.toLowerCase(), focusRef);
  },
};

focusRef = bindKeys(() => state, actions);

if (isShot) {
  state = stageShot(shot, seed);
  renderScreen(app, state, actions, best);
} else {
  render();
}

// The round clock: 10 ticks a second while a round is live. Frozen in
// screenshot mode and whenever the game is not in a live round.
setInterval(() => {
  if (isShot) return;
  if (!state || state.phase !== PHASE_PLAY) return;
  const result = tick(state, 0.1);
  updateTimer(state);
  if (result === 'timeout') {
    playWrong();
    render();
    scheduleAuto();
  }
}, 100);
