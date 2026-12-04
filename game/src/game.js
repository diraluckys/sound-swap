// Sound Swap — the rules.
// One clear job: game state and scoring. No DOM here: this file only
// knows rounds, lives, streaks, points and the timer. The screen
// (render.js) and the keys (input.js) talk to it through these functions.

import {
  TIERS,
  ROUND_COUNT,
  SECONDS_PER_ROUND,
  MAX_LIVES,
  HINT_COST,
  swapPositions,
  correctLetters,
} from './words.js';
import { mulberry32, shuffled } from './random.js';

export const PHASE_HOWTO = 'howto';
export const PHASE_PLAY = 'play';
export const PHASE_FEEDBACK = 'feedback';
export const PHASE_END = 'end';

// 3 easy + 3 medium + 3 hard + 1 master, shuffled inside each tier.
export function buildRounds(seed) {
  const rng = mulberry32(seed);
  const pick = (tier, n) => shuffled(rng, TIERS[tier]).slice(0, n);
  const chosen = [
    ...pick('easy', 3),
    ...pick('medium', 3),
    ...pick('hard', 3),
    ...pick('master', 1),
  ];
  return chosen.map((entry) => ({
    entry,
    pos: swapPositions(entry),
    answer: correctLetters(entry),
  }));
}

export function rankFor(score) {
  if (score >= 1800) return 'Master of the Swap';
  if (score >= 1200) return 'Spoonerism Pro';
  if (score >= 800) return 'Sound Swapper';
  if (score >= 400) return 'Word Juggler';
  return 'Tongue-Tied';
}

export function newGame(seed) {
  const state = {
    seed,
    rounds: buildRounds(seed),
    roundIndex: 0,
    score: 0,
    lives: MAX_LIVES,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    phase: PHASE_PLAY,
    // per-round fields, reset by startRound()
    typed: ['', ''],
    hintUsed: false,
    hintLetter: null,
    timeLeft: SECONDS_PER_ROUND,
    feedback: null, // { kind: 'correct'|'wrong'|'timeout', gain: number }
    lastGain: 0,
  };
  startRound(state);
  return state;
}

export function currentRound(state) {
  return state.rounds[state.roundIndex];
}

export function startRound(state) {
  state.typed = ['', ''];
  state.hintUsed = false;
  state.hintLetter = null;
  state.timeLeft = SECONDS_PER_ROUND;
  state.feedback = null;
  state.lastGain = 0;
  state.phase = PHASE_PLAY;
}

// Points for a correct swap: 100 base + 2 per second left + streak bonus.
export function pointsFor(state) {
  const timeBonus = Math.round(state.timeLeft) * 2;
  const streakBonus = Math.min(state.streak, 5) * 25;
  return 100 + timeBonus + streakBonus;
}

// The player submits the two typed letters. Returns 'correct' or 'wrong'.
// On correct the round ends with a gain; on wrong a life is lost and the
// player may try again (the typed letters stay so they can fix them).
export function submitGuess(state) {
  if (state.phase !== PHASE_PLAY) return null;
  const round = currentRound(state);
  const typed = state.typed.map((t) => (t || '').toLowerCase());
  if (typed[0] === round.answer[0] && typed[1] === round.answer[1]) {
    const gain = pointsFor(state);
    state.score += gain;
    state.lastGain = gain;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.solved += 1;
    state.feedback = { kind: 'correct', gain };
    state.phase = PHASE_FEEDBACK;
    return 'correct';
  }
  state.lives -= 1;
  state.streak = 0;
  state.feedback = { kind: 'wrong', gain: 0 };
  state.phase = PHASE_FEEDBACK;
  return 'wrong';
}

// Reveal the first correct letter (locked in its box). Costs HINT_COST,
// score never goes below zero. Once per round.
export function useHint(state) {
  if (state.phase !== PHASE_PLAY || state.hintUsed) return false;
  const round = currentRound(state);
  state.hintUsed = true;
  state.hintLetter = round.answer[0];
  state.typed[0] = round.answer[0];
  state.score = Math.max(0, state.score - HINT_COST);
  return true;
}

// Advance the clock by dt seconds. Returns 'timeout' when the round ran out.
export function tick(state, dt) {
  if (state.phase !== PHASE_PLAY) return null;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    state.lives -= 1;
    state.streak = 0;
    state.feedback = { kind: 'timeout', gain: 0 };
    state.phase = PHASE_FEEDBACK;
    return 'timeout';
  }
  return null;
}

// Move on after feedback. Returns 'next' or 'end'.
export function advance(state) {
  if (state.lives <= 0) {
    state.phase = PHASE_END;
    return 'end';
  }
  if (state.roundIndex + 1 >= ROUND_COUNT) {
    state.phase = PHASE_END;
    return 'end';
  }
  state.roundIndex += 1;
  startRound(state);
  return 'next';
}

export { ROUND_COUNT, SECONDS_PER_ROUND, MAX_LIVES, HINT_COST };
