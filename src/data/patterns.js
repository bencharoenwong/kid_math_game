import { randomInt, pickRandom } from '../utils/random';

const adding = (step, starts) =>
  starts.map((start) => ({
    pattern: [0, 1, 2, 3].map((i) => start + step * i),
    answer: start + step * 4,
    hint: `Add ${step} each time`,
  }));

const doubling = (start) => ({
  pattern: [1, 2, 4, 8].map((n) => start * n),
  answer: start * 16,
  hint: 'Double each time',
});

const EASY = [
  ...adding(1, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
  ...adding(2, [0, 1, 2, 3, 4, 5]),
  ...adding(5, [0, 5, 10]),
  ...adding(10, [0, 10, 20]),
];

const MEDIUM = [
  ...adding(2, [10, 11, 20]),
  ...adding(3, [0, 1, 2, 3]),
  ...adding(4, [0, 1, 2, 3, 4]),
  ...adding(6, [0, 1, 2, 3, 4, 5, 6]),
  doubling(1),
];

const HARD = [
  ...[7, 8, 9, 11, 12].flatMap((step) => adding(step, [0, 1, 2])),
  doubling(2),
  doubling(3),
  { pattern: [1, 4, 9, 16], answer: 25, hint: '1×1, 2×2, 3×3, 4×4...' },
];

// Each level mixes in the one below it for review
const PATTERNS = {
  easy: EASY,
  medium: [...EASY, ...MEDIUM],
  hard: [...MEDIUM, ...HARD],
};

export function generatePattern(level) {
  const selected = pickRandom(PATTERNS[level]);
  const offsets = [-2, -1, 1, 2];
  offsets.splice(randomInt(0, 3), 1);
  offsets.splice(randomInt(0, 2), 1);
  const options = offsets.map((offset) => selected.answer + offset);
  options.splice(randomInt(0, 2), 0, selected.answer);
  return { ...selected, options };
}
