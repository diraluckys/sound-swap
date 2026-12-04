// Sound Swap — keyboard and focus.
// One clear job: turn key presses into game actions. The two letter
// boxes are real inputs, but typing is routed through the game state
// (not the browser's default fill) so a re-render can never eat a key.

import { PHASE_HOWTO, PHASE_PLAY, PHASE_FEEDBACK, PHASE_END } from './game.js';

// Bind once. getState returns the live state object; actions are the
// same callbacks the buttons use. Returns a focus tracker the caller
// keeps: { active: 0 } — the box the player is typing into.
export function bindKeys(getState, actions) {
  const focus = { active: 0 };
  document.addEventListener('focusin', (e) => {
    const box = e.target && e.target.closest ? e.target.closest('.letter-box') : null;
    if (box) focus.active = Number(box.dataset.box || 0);
  });
  document.addEventListener('keydown', (e) => {
    const state = getState();
    if (!state) return;
    if (state.phase === PHASE_HOWTO) {
      if (e.key === 'Enter') actions.onStart();
      return;
    }
    if (state.phase === PHASE_END) {
      if (e.key === 'Enter') actions.onAgain();
      return;
    }
    if (state.phase === PHASE_FEEDBACK) {
      if (e.key === 'Enter') actions.onNext();
      return;
    }
    if (state.phase !== PHASE_PLAY) return;
    if (/^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      actions.onType(e.key.toLowerCase(), focus);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      actions.onBackspace(focus);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      actions.onSubmit();
    } else if (e.key.toLowerCase() === 'h') {
      e.preventDefault();
      actions.onHint();
    }
  });
  return focus;
}
