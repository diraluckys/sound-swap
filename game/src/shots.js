// Sound Swap — staged scenes for the screenshots.
// One clear job: put the game in an exact, repeatable state for each
// picture the maker takes (?shot=howto|play|solved|end&seed=N). No
// randomness here beyond the fixed seed, no timer runs: the same shot
// always shows the same screen. These scenes are only for pictures;
// normal play never calls them.

import { newGame, currentRound, submitGuess, startRound, PHASE_HOWTO, PHASE_END } from './game.js';

export function stageShot(shot, seed) {
  const state = newGame(seed);
  if (shot === 'howto') {
    state.phase = PHASE_HOWTO;
    return state;
  }
  if (shot === 'play') {
    // Second round, first letter already typed, clock at 22s, a streak going.
    state.roundIndex = 1;
    startRound(state);
    const round = currentRound(state);
    state.typed = [round.answer[0], ''];
    state.timeLeft = 22;
    state.score = 150;
    state.streak = 2;
    state.bestStreak = 2;
    return state;
  }
  if (shot === 'solved') {
    // First round just solved: the answer glows green, the gain is shown.
    state.timeLeft = 18;
    state.typed = currentRound(state).answer.slice();
    submitGuess(state);
    return state;
  }
  if (shot === 'end') {
    state.phase = PHASE_END;
    state.roundIndex = 9;
    state.score = 1240;
    state.solved = 8;
    state.bestStreak = 5;
    state.lives = 1;
    state.streak = 0;
    return state;
  }
  return state;
}
