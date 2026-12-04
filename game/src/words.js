// Sound Swap — the sayings.
// One clear job: the word data. Every entry is a familiar saying with
// the first sounds of two words swapped (mixed) and the true saying
// (answer), plus a short clue that gives the meaning. All pairs follow
// one strict rule so the game is fair: the swap is exactly one single
// consonant at the start of each of two words — swapping the two mixed
// first letters rebuilds the answer exactly. (Real spoonerisms also swap
// clusters like "sp" or prepend to vowel words; those are left out here,
// because a two-letter answer must be exactly checkable.) Every pair is
// verified by validateAll() and by a Node test before shipping.

export const ROUND_COUNT = 10;
export const SECONDS_PER_ROUND = 30;
export const MAX_LIVES = 3;
export const HINT_COST = 50;

// Tiers in play order: easy rounds first, master last.
export const TIERS = {
  easy: [
    { mixed: 'ciece of pake', answer: 'piece of cake', clue: 'very easy' },
    { mixed: 'fold ceet', answer: 'cold feet', clue: 'sudden fear before a big step' },
    { mixed: 'hay of rope', answer: 'ray of hope', clue: 'a glimmer of a better outcome' },
    { mixed: 'fime tlies', answer: 'time flies', clue: 'time passes quickly' },
    { mixed: 'a cappy hamper', answer: 'a happy camper', clue: 'a joyful tent-dweller' },
    { mixed: 'bave a hall', answer: 'have a ball', clue: 'enjoy yourself a lot' },
    { mixed: 'dands hown', answer: 'hands down', clue: 'without any doubt' },
    { mixed: 'some hweet home', answer: 'home sweet home', clue: 'there\u2019s no place like it' },
    { mixed: 'ceep your khin up', answer: 'keep your chin up', clue: 'stay positive' },
    { mixed: 'tong lime no see', answer: 'long time no see', clue: 'it\u2019s been a while' },
    { mixed: 'bo for groke', answer: 'go for broke', clue: 'risk everything' },
    { mixed: 'a lilver sining', answer: 'a silver lining', clue: 'a reason to stay hopeful' },
  ],
  medium: [
    { mixed: 'belly jeans', answer: 'jelly beans', clue: 'a sweet you eat by the handful' },
    { mixed: 'treen ghumb', answer: 'green thumb', clue: 'a talent for growing plants' },
    { mixed: 'bat on the pack', answer: 'pat on the back', clue: 'praise for a job well done' },
    { mixed: 'mace the fusic', answer: 'face the music', clue: 'accept the consequences' },
    { mixed: 'biss the moat', answer: 'miss the boat', clue: 'lose your chance' },
    { mixed: 'fave a hield day', answer: 'have a field day', clue: 'enjoy yourself thoroughly' },
    { mixed: 'a shorn in my tide', answer: 'a thorn in my side', clue: 'something that keeps annoying you' },
    { mixed: 'dair of the hog', answer: 'hair of the dog', clue: 'a morning drink to cure a hangover' },
    { mixed: 'a hed rerring', answer: 'a red herring', clue: 'a misleading clue' },
    { mixed: 'sull fteam ahead', answer: 'full steam ahead', clue: 'charging forward at full power' },
    { mixed: 'look, hine and sinker', answer: 'hook, line and sinker', clue: 'fell for it completely' },
    { mixed: 'tlip of the songue', answer: 'slip of the tongue', clue: 'a spoken mistake' },
  ],
  hard: [
    { mixed: 'heedle in a naystack', answer: 'needle in a haystack', clue: 'nearly impossible to find' },
    { mixed: 'cet the lat out of the bag', answer: 'let the cat out of the bag', clue: 'give away a secret' },
    { mixed: 'gump the jun', answer: 'jump the gun', clue: 'start before you are supposed to' },
    { mixed: 'bast lut not least', answer: 'last but not least', clue: 'final, but just as important' },
    { mixed: 'book lefore you leap', answer: 'look before you leap', clue: 'think first' },
    { mixed: 'po nain, no gain', answer: 'no pain, no gain', clue: 'effort brings reward' },
    { mixed: 'mot ny cup of tea', answer: 'not my cup of tea', clue: 'not something I enjoy' },
    { mixed: 'nly by fight', answer: 'fly by night', clue: 'a business that vanishes overnight' },
    { mixed: 'a lack of pies', answer: 'a pack of lies', clue: 'untruths, plural' },
    { mixed: 'a plash in the fan', answer: 'a flash in the pan', clue: 'a brief moment of fame' },
    { mixed: 'lalf a hoaf', answer: 'half a loaf', clue: 'something is better than nothing' },
    { mixed: 'nit the hail on the head', answer: 'hit the nail on the head', clue: 'say exactly the right thing' },
  ],
  master: [
    { mixed: 'hear your weart on your sleeve', answer: 'wear your heart on your sleeve', clue: 'show your feelings openly' },
    { mixed: 'cou can\u2019t judge a book by its yover', answer: 'you can\u2019t judge a book by its cover', clue: 'don\u2019t judge by looks' },
    { mixed: 'gour yuess is as good as mine', answer: 'your guess is as good as mine', clue: 'I don\u2019t know either' },
    { mixed: 'whe triting on the wall', answer: 'the writing on the wall', clue: 'a clear sign of what is coming' },
    { mixed: 'gake it with a train of salt', answer: 'take it with a grain of salt', clue: 'don\u2019t believe it fully' },
    { mixed: 'gild woose chase', answer: 'wild goose chase', clue: 'a hopeless search' },
    { mixed: 'sindow whopping', answer: 'window shopping', clue: 'looking without buying' },
    { mixed: 'phen wigs fly', answer: 'when pigs fly', clue: 'something that will never happen' },
    { mixed: 'mo take a long story short', answer: 'to make a long story short', clue: 'in short' },
    { mixed: 'gear it through the hrapevine', answer: 'hear it through the grapevine', clue: 'learn news by gossip' },
  ],
};

// The first alphabetic character of a word (skips quotes and punctuation).
export function firstLetter(word) {
  const m = word.match(/[a-z]/i);
  return m ? m[0].toLowerCase() : '';
}

// The word with its first alphabetic character replaced by `letter`.
export function withFirstLetter(word, letter) {
  return word.replace(/[a-z]/i, letter);
}

// Find the two word positions whose first letters were swapped.
// Returns [a, b] (a < b) or null when the pair does not look like a swap.
export function swapPositions(entry) {
  const mixed = entry.mixed.split(' ');
  const answer = entry.answer.split(' ');
  if (mixed.length !== answer.length) return null;
  const diffs = [];
  for (let i = 0; i < mixed.length; i++) {
    if (firstLetter(mixed[i]) !== firstLetter(answer[i])) diffs.push(i);
  }
  if (diffs.length !== 2) return null;
  // Swapping the two mixed first letters must rebuild the answer.
  const [a, b] = diffs;
  const rebuilt = mixed.slice();
  rebuilt[a] = withFirstLetter(mixed[a], firstLetter(mixed[b]));
  rebuilt[b] = withFirstLetter(mixed[b], firstLetter(mixed[a]));
  if (rebuilt.join(' ') !== entry.answer) return null;
  return diffs;
}

// The two letters the player must type, in the order they appear.
export function correctLetters(entry) {
  const pos = swapPositions(entry);
  if (!pos) return null;
  const words = entry.answer.split(' ');
  return pos.map((i) => firstLetter(words[i]));
}

// True when every entry in every tier is a clean two-word swap.
export function validateAll() {
  const bad = [];
  for (const [tier, list] of Object.entries(TIERS)) {
    list.forEach((entry, i) => {
      if (!swapPositions(entry) || !correctLetters(entry)) bad.push(`${tier}[${i}] ${entry.mixed}`);
    });
  }
  return bad;
}
