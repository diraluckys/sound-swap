// Sound Swap — the screen.
// One clear job: turn game state into DOM. It builds the how-to, play
// and end screens, and updates only the timer bar on each tick so the
// letter boxes never lose focus while the clock runs.

import {
  currentRound,
  rankFor,
  PHASE_HOWTO,
  PHASE_PLAY,
  PHASE_FEEDBACK,
  PHASE_END,
  SECONDS_PER_ROUND,
  MAX_LIVES,
  ROUND_COUNT,
  HINT_COST,
} from './game.js';
import { TIERS, firstLetter } from './words.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function hearts(lives) {
  let out = '';
  for (let i = 0; i < MAX_LIVES; i++) out += i < lives ? '\u2665' : '\u2661';
  return out;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// The worked example on the how-to screen, taken from the real data.
function exampleBlock() {
  const ex = TIERS.easy[0];
  const words = ex.mixed.split(' ');
  const mixed = words
    .map((w, i) => (i === 0 || i === 2 ? `<span class="ex-swap">${esc(w)}</span>` : esc(w)))
    .join(' ');
  return `
    <div class="example">
      <div class="example-mixed">${mixed}</div>
      <div class="example-arrow">\u21c4 swap the first sounds back \u21c4</div>
      <div class="example-answer">${esc(ex.answer)}</div>
      <div class="example-clue">It means: ${esc(ex.clue)}. Type <b>P</b> and <b>C</b> to fix it.</div>
    </div>`;
}

function headerHtml(state) {
  return `
    <header class="hud">
      <div class="hud-item">SCORE <b id="score-val">${state.score}</b></div>
      <div class="hud-item">LIVES <b id="lives-val" class="lives">${hearts(state.lives)}</b></div>
      <div class="hud-item">STREAK <b id="streak-val">\u00d7${Math.min(state.streak, 5)}</b></div>
      <div class="hud-item">ROUND <b id="round-val">${Math.min(state.roundIndex + 1, ROUND_COUNT)}/${ROUND_COUNT}</b></div>
    </header>
    <div class="timer" role="timer" aria-label="time left">
      <div id="timer-fill" class="timer-fill" style="width: ${(state.timeLeft / SECONDS_PER_ROUND) * 100}%"></div>
      <span id="timer-text" class="timer-text">${Math.ceil(state.timeLeft)}s</span>
    </div>`;
}

function phraseHtml(state) {
  const round = currentRound(state);
  // A solved round shows the true saying, the swapped words glowing green.
  if (state.phase === PHASE_FEEDBACK && state.feedback && state.feedback.kind === 'correct') {
    const words = round.entry.answer.split(' ');
    const [a, b] = round.pos;
    return words
      .map((word, i) => `<span class="word${i === a || i === b ? ' solved-word' : ''}"><span class="word-text">${esc(word)}</span></span>`)
      .join('<span class="word-gap"></span>');
  }
  const words = round.entry.mixed.split(' ');
  const [a, b] = round.pos;
  return words
    .map((word, i) => {
      const isSwap = i === a || i === b;
      const boxIndex = i === a ? 0 : i === b ? 1 : -1;
      const letter = boxIndex >= 0 ? state.typed[boxIndex] || '' : '';
      const hinted = boxIndex === 0 && state.hintLetter !== null;
      const box = isSwap
        ? `<input class="letter-box${hinted ? ' hinted' : ''}" data-box="${boxIndex}"
             maxlength="1" value="${esc(letter)}" ${hinted ? 'disabled' : ''}
             aria-label="first letter of word ${i + 1}" autocomplete="off" />`
        : '<span class="letter-spacer"></span>';
      return `<span class="word${isSwap ? ' swap-word' : ''}"><span class="word-text">${esc(word)}</span>${box}</span>`;
    })
    .join('<span class="word-gap"></span>');
}

function feedbackHtml(state) {
  const fb = state.feedback;
  if (!fb) return '';
  const round = currentRound(state);
  if (fb.kind === 'correct') {
    return `<div class="feedback good" role="status">
      <b>\u2713 That's it!</b> ${esc(round.entry.answer)} &mdash; <b>+${fb.gain} points</b>
      <button id="next-btn" class="btn small">Next round \u203a</button>
    </div>`;
  }
  if (fb.kind === 'wrong') {
    const over = state.lives <= 0;
    return `<div class="feedback bad" role="status">
      <b>\u2717 Not quite.</b> Those sounds don't make a saying.
      ${over ? 'Out of lives!' : 'Fix a letter and try again.'}
      ${over
        ? '<button id="next-btn" class="btn small">See results \u203a</button>'
        : '<button id="retry-btn" class="btn small">Try again</button>'}
    </div>`;
  }
  return `<div class="feedback timeout" role="status">
    <b>\u23f0 Time!</b> The saying was: <b>${esc(round.entry.answer)}</b>
    <button id="next-btn" class="btn small">Next round \u203a</button>
  </div>`;
}

function howtoHtml() {
  return `
    <div class="screen howto">
      <h1 class="title">SOUND SWAP</h1>
      <p class="tagline">Two words in a saying swapped their first sounds.<br/>Swap them back!</p>
      ${exampleBlock()}
      <ul class="rules">
        <li><b>10 rounds</b> &mdash; a mixed-up saying each round, with a clue to its meaning.</li>
        <li><b>30 seconds</b> per round. Type the <b>two correct first letters</b> (keyboard or the letter buttons) and press <b>SWAP!</b></li>
        <li><b>3 lives.</b> A wrong swap or a timeout costs one life.</li>
        <li><b>Streaks pay:</b> each round in a row adds +25, up to +125. Fast answers add +2 per second left.</li>
        <li><b>Hint</b> reveals the first letter for ${HINT_COST} points.</li>
      </ul>
      <button id="start-btn" class="btn big">Start playing</button>
      <p class="fine">No network, no sign-up. Best score is saved on this device.</p>
    </div>`;
}

function playHtml(state) {
  const round = currentRound(state);
  const bothFilled = state.typed[0] && state.typed[1];
  const tierName = ['easy', 'medium', 'hard', 'master'][Math.floor(state.roundIndex / 3)] || 'master';
  return `
    <div class="screen play">
      ${headerHtml(state)}
      <div class="tier">Round ${state.roundIndex + 1} &mdash; ${tierName}</div>
      <div class="mixed-label">This saying got its sounds swapped:</div>
      <div class="phrase">${phraseHtml(state)}</div>
      <div class="clue">It means: <i>${esc(round.entry.clue)}</i></div>
      ${state.phase === PHASE_PLAY ? `
      <div class="actions">
        <button id="hint-btn" class="btn ghost" ${state.hintUsed ? 'disabled' : ''}>
          Hint: reveal 1st letter (&minus;${HINT_COST})
        </button>
        <button id="swap-btn" class="btn big" ${bothFilled ? '' : 'disabled'}>SWAP! \u21c4</button>
      </div>` : ''}
      ${feedbackHtml(state)}
      ${state.phase === PHASE_PLAY ? `
      <div class="alpha" id="alpha-strip">
        ${ALPHABET.map((l) => `<button class="alpha-key" data-letter="${l}">${l}</button>`).join('')}
        <button class="alpha-key wide" data-letter="BACKSPACE">\u232b</button>
      </div>
      <p class="fine">Type the two letters, or tap them here. Enter swaps, Backspace clears.</p>` : ''}
    </div>`;
}

function endHtml(state, best) {
  const allSolved = state.solved >= ROUND_COUNT;
  const headline = allSolved ? 'Every saying unswapped!' : state.lives <= 0 ? 'Out of lives!' : 'Game over';
  return `
    <div class="screen end">
      <h1 class="title small">SOUND SWAP</h1>
      <h2 class="headline">${headline}</h2>
      <div class="final-score">${state.score}</div>
      <div class="rank">Rank: <b>${rankFor(state.score)}</b></div>
      <div class="stats">
        <div class="stat"><b>${state.solved}/${ROUND_COUNT}</b><span>sayings solved</span></div>
        <div class="stat"><b>\u00d7${state.bestStreak}</b><span>best streak</span></div>
        <div class="stat"><b>${state.lives}</b><span>lives left</span></div>
        <div class="stat"><b>${best}</b><span>best score</span></div>
      </div>
      <button id="again-btn" class="btn big">Play again</button>
      <p class="fine">Tip: a streak of 5 adds +125 a round &mdash; and every second left adds +2.</p>
    </div>`;
}

// Full screen rebuild. Call on phase changes, guesses, hints and rounds.
export function renderScreen(app, state, actions, best) {
  if (state.phase === PHASE_HOWTO) {
    app.innerHTML = howtoHtml();
    app.querySelector('#start-btn').addEventListener('click', actions.onStart);
    return;
  }
  if (state.phase === PHASE_END) {
    app.innerHTML = endHtml(state, best);
    app.querySelector('#again-btn').addEventListener('click', actions.onAgain);
    return;
  }
  app.innerHTML = playHtml(state);
  const hintBtn = app.querySelector('#hint-btn');
  if (hintBtn) hintBtn.addEventListener('click', actions.onHint);
  const swapBtn = app.querySelector('#swap-btn');
  if (swapBtn) swapBtn.addEventListener('click', actions.onSubmit);
  const nextBtn = app.querySelector('#next-btn');
  if (nextBtn) nextBtn.addEventListener('click', actions.onNext);
  const retryBtn = app.querySelector('#retry-btn');
  if (retryBtn) retryBtn.addEventListener('click', actions.onRetry);
  app.querySelectorAll('.alpha-key').forEach((key) => {
    key.addEventListener('click', () => actions.onAlpha(key.dataset.letter));
  });
  // Focus the first empty, editable letter box.
  const boxes = app.querySelectorAll('.letter-box:not([disabled])');
  if (boxes.length && state.phase === PHASE_PLAY) {
    const firstEmpty = [...boxes].find((b) => !b.value) || boxes[0];
    firstEmpty.focus();
  }
}

// Timer-only update: cheap, keeps the letter boxes focused.
export function updateTimer(state) {
  const fill = document.getElementById('timer-fill');
  const text = document.getElementById('timer-text');
  if (!fill || !text) return;
  const pct = Math.max(0, (state.timeLeft / SECONDS_PER_ROUND) * 100);
  fill.style.width = `${pct}%`;
  fill.classList.toggle('low', state.timeLeft <= 10);
  text.textContent = `${Math.ceil(state.timeLeft)}s`;
}

// Keep the two letter boxes in sync with state.typed without a full
// re-render (a full rebuild would steal focus mid-word).
export function syncBoxes(state) {
  const boxes = document.querySelectorAll('.letter-box');
  boxes.forEach((box) => {
    const i = Number(box.dataset.box || 0);
    if (box.value !== (state.typed[i] || '')) box.value = state.typed[i] || '';
  });
  const swapBtn = document.getElementById('swap-btn');
  if (swapBtn) swapBtn.disabled = !(state.typed[0] && state.typed[1]);
}

// Header-only update after a score or lives change.
export function updateHeader(state) {
  const score = document.getElementById('score-val');
  if (score) score.textContent = state.score;
  const lives = document.getElementById('lives-val');
  if (lives) lives.textContent = hearts(state.lives);
  const streak = document.getElementById('streak-val');
  if (streak) streak.textContent = `\u00d7${Math.min(state.streak, 5)}`;
}

export { firstLetter };
