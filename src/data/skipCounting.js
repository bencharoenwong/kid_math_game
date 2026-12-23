import { randomInt, pickRandom } from '../utils/random';

const SEQUENCE_LENGTH = 6;

// `maxStart` is how many jumps from zero the sequence may begin at
const SKIP_COUNT = {
  easy: { steps: [2], maxStart: 5 },
  medium: { steps: [2, 5, 10], maxStart: 4 },
  hard: { steps: [3, 4, 6, 7, 8, 9, 11, 12], maxStart: 3 },
};

export function generateSkipCount(level) {
  const { steps, maxStart } = SKIP_COUNT[level];
  const by = pickRandom(steps);
  const start = randomInt(0, maxStart) * by;
  const sequence = Array.from({ length: SEQUENCE_LENGTH }, (_, i) => start + by * i);
  const missing = randomInt(1, SEQUENCE_LENGTH - 1); // never the starting number
  return { by, sequence, missing, answer: sequence[missing] };
}
