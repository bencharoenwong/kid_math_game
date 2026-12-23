import { describe, expect, test } from 'vitest';
import { getColumns } from '../../src/data/arithmetic';
import { MODES, newQuestion } from '../../src/modes';

const LEVELS = ['easy', 'medium', 'hard'];
const MAX_ANSWER = {
  addition: { easy: 10, medium: 20, hard: 50 },
  subtraction: { easy: 10, medium: 20, hard: 50 },
  longaddition: { easy: 999, medium: 999, hard: 999 },
  groups: { easy: 15, medium: 20, hard: 36 },
  multiplication: { easy: 100, medium: 60, hard: 144 },
  skipcount: { easy: 20, medium: 90, hard: 96 },
  patterns: { easy: 60, medium: 60, hard: 60 },
};
const cases = MODES.flatMap((mode) => LEVELS.map((level) => ({ mode, level, id: mode.id })));
const make = (mode, level, count) => Array.from({ length: count }, () => newQuestion(mode, level));

describe.each(cases)('$id, $level', ({ mode, level }) => {
  const questions = make(mode, level, 1000);

  test('answers are whole numbers in range', () => {
    for (const { answer } of questions) {
      expect(Number.isInteger(answer)).toBe(true);
      expect(answer).toBeGreaterThanOrEqual(0);
      expect(answer).toBeLessThanOrEqual(MAX_ANSWER[mode.id][level]);
    }
  });

  test('a question never comes back within the next three', () => {
    const keys = questions.map(mode.keyOf);
    keys.forEach((key, i) => expect(keys.slice(i + 1, i + 4)).not.toContain(key));
  });
});

const mode = (id) => MODES.find((m) => m.id === id);

test.each(LEVELS)('arithmetic is right (%s)', (level) => {
  for (const { a, b, answer } of make(mode('addition'), level, 300)) expect(answer).toBe(a + b);
  for (const { a, b, answer } of make(mode('subtraction'), level, 300)) expect(answer).toBe(a - b);
  for (const { a, b, answer } of make(mode('multiplication'), level, 300)) expect(answer).toBe(a * b);
  for (const { a, b, answer } of make(mode('groups'), level, 300)) expect(answer).toBe(a * b);
});

test.each([['easy', 0], ['medium', 1], ['hard', 2]])('Big Addition, %s: carries %i times', (level, carries) => {
  for (const { a, b, answer } of make(mode('longaddition'), level, 300)) {
    const columns = getColumns(a, b);
    expect(answer).toBe(a + b);
    expect(Number(columns.map(({ digit }) => digit).reverse().join(''))).toBe(answer);
    expect(columns.filter(({ carryOut }) => carryOut)).toHaveLength(carries);
  }
});

test.each(LEVELS)('patterns offer three different choices, one of them right (%s)', (level) => {
  for (const { options, answer } of make(mode('patterns'), level, 300)) {
    expect(new Set(options).size).toBe(3);
    expect(options).toContain(answer);
  }
});
