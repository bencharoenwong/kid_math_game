import { describe, expect, test } from 'vitest';
import {
  TRAIL_STEPS, WALK_LENGTH, finishWalk, getTrail, makeExample, makeWalk, trailSolution, walkResult,
} from '../../src/data/trail';
import { NEW_HERO } from '../../src/hooks/useStats';

describe.each(TRAIL_STEPS)('$id', ({ id, make }) => {
  const questions = Array.from({ length: 500 }, make);

  test('questions can be answered and are right', () => {
    for (const question of questions) {
      const { text, answer, options, hint } = question;
      expect(hint).toBeTruthy();
      expect(text).toContain('?');
      expect(Number.isInteger(answer) && answer >= 0 && answer <= 100).toBe(true);
      const sum = text.match(/^(\d+) ([+−×]) (\d+) = \?$/);
      if (sum) {
        const [a, b] = [Number(sum[1]), Number(sum[3])];
        expect(answer).toBe({ '+': a + b, '−': a - b, '×': a * b }[sum[2]]);
      }
      if (options) {
        expect(new Set(options).size).toBe(2);
        expect(answer).toBe(Math.max(...options));
      }
      expect(trailSolution(question)).toContain(String(answer));
    }
  });

  test('a walk has ten questions and never repeats one back to back', () => {
    for (let i = 0; i < 20; i++) {
      const walk = makeWalk(id);
      expect(walk).toHaveLength(WALK_LENGTH);
      walk.slice(1).forEach((question, at) => {
        const same = (q) => JSON.stringify([q.text, q.answer, q.options]);
        // Review questions come from other steps, so only compare within the step
        if (![3, 7, 2, 6].includes(at)) expect(same(question)).not.toBe(same(walk[at]));
      });
    }
  });
});

const walks = (progress, id, scores) =>
  scores.reduce((hero, score) => ({ ...hero, trail: finishWalk(hero, id, score) }), progress);

test('the starting level sets the first step until one is passed', () => {
  expect(getTrail(NEW_HERO).current).toBe('count-5');
  expect(getTrail({ ...NEW_HERO, startLevel: 'medium' }).current).toBe('add-10');
  expect(getTrail({ startLevel: 'easy' })).toEqual({ current: 'count-5', steps: {} }); // saved before the trail existed
  const tried = walks(NEW_HERO, 'count-5', [4]);
  expect(getTrail({ ...tried, startLevel: 'medium' }).current).toBe('add-10');
});

test('two great walks in a row pass a step', () => {
  const almost = walks(NEW_HERO, 'count-5', [9, 8, 10]);
  expect(getTrail(almost)).toMatchObject({ current: 'count-5', steps: { 'count-5': { good: 1, passed: false } } });
  expect(getTrail(walks(almost, 'count-5', [9]))).toMatchObject({ current: 'count-10', steps: { 'count-5': { passed: true } } });
});

test('passing an easier step does not move the trail back', () => {
  const ahead = walks(NEW_HERO, 'add-5', [10, 10]);
  expect(getTrail(ahead).current).toBe('take-1-2');
  expect(getTrail(walks(ahead, 'count-5', [10, 10])).current).toBe('take-1-2');
});

test('offers an easier step after a hard walk, and nothing past the end', () => {
  expect(walkResult('count-10', 3, { good: 0, passed: false }).next.id).toBe('count-5');
  expect(walkResult('count-5', 3, { good: 0, passed: false }).next).toBeUndefined();
  expect(walkResult('times', 10, { good: 2, passed: true }).next).toBeUndefined();
});

test('never opens a walk with the example just shown', () => {
  for (let i = 0; i < 300; i++) {
    const example = makeExample('count-5');
    expect(makeWalk('count-5')[0].answer).not.toBe(example.answer);
  }
});
