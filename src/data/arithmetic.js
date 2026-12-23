import { randomInt, pickRandom } from '../utils/random';

// Every generator takes a level: 'easy', 'medium' or 'hard'.

const ADDITION = {
  easy: { min: 1, max: 9, maxSum: 10 },
  medium: { min: 1, max: 15, maxSum: 20 },
  hard: { min: 5, max: 30, maxSum: 50 },
};

export function generateAddition(level) {
  const { min, max, maxSum } = ADDITION[level];
  let a, b;
  do {
    a = randomInt(min, max);
    b = randomInt(min, max);
  } while (a + b > maxSum);
  return { a, b, answer: a + b };
}

const SUBTRACTION = {
  easy: [5, 10],
  medium: [10, 20],
  hard: [15, 50],
};

export function generateSubtraction(level) {
  const a = randomInt(...SUBTRACTION[level]);
  const b = randomInt(1, a);
  return { a, b, answer: a - b };
}

// How many times you carry (regroup) at each level
const LONG_ADDITION_CARRIES = { easy: 0, medium: 1, hard: 2 };

/**
 * Work out a column addition from the ones up.
 * Each column: { a, b, carryIn, sum, digit, carryOut }
 */
export function getColumns(a, b) {
  const columns = [];
  let carryIn = 0;
  for (let place = 1; place <= 100; place *= 10) {
    const digitA = Math.floor(a / place) % 10;
    const digitB = Math.floor(b / place) % 10;
    const sum = digitA + digitB + carryIn;
    const carryOut = sum >= 10 ? 1 : 0;
    columns.push({ a: digitA, b: digitB, carryIn, sum, digit: sum % 10, carryOut });
    carryIn = carryOut;
  }
  return columns;
}

/** 3-digit + 3-digit, with the total kept to 3 digits. */
export function generateLongAddition(level) {
  let a, b;
  do {
    a = randomInt(101, 898);
    b = randomInt(101, 898);
  } while (
    a + b > 999 ||
    getColumns(a, b).filter((c) => c.carryOut).length !== LONG_ADDITION_CARRIES[level]
  );
  return { a, b, answer: a + b };
}

const GROUPS = {
  easy: { maxGroups: 5, maxPerGroup: 5, maxTotal: 15 },
  medium: { maxGroups: 5, maxPerGroup: 6, maxTotal: 20 },
  hard: { maxGroups: 6, maxPerGroup: 6, maxTotal: 36 },
};
const GROUP_EMOJIS = ['🍕', '⭐', '🐢', '🥷', '🎯', '🍪', '🌟', '🏆'];

export function generateGroups(level) {
  const { maxGroups, maxPerGroup, maxTotal } = GROUPS[level];
  const a = randomInt(2, maxGroups);
  const b = randomInt(2, Math.min(maxPerGroup, Math.floor(maxTotal / a)));
  return { a, b, answer: a * b, emoji: pickRandom(GROUP_EMOJIS) };
}

const range = (min, max) => Array.from({ length: max - min + 1 }, (_, i) => min + i);

const MULTIPLICATION = {
  easy: { tables: [2, 5, 10], times: range(1, 10) },
  medium: { tables: range(2, 6), times: range(2, 10) },
  hard: { tables: range(2, 12), times: range(2, 12) },
};

export function generateMultiplication(level) {
  const { tables, times } = MULTIPLICATION[level];
  const a = pickRandom(tables);
  const b = pickRandom(times);
  return { a, b, answer: a * b };
}
