import {
  generateAddition,
  generateGroups,
  generateLongAddition,
  generateMultiplication,
  generateSubtraction,
} from './data/arithmetic';
import { generatePattern } from './data/patterns';
import { generateSkipCount } from './data/skipCounting';
import { trailSolution } from './data/trail';
import { generateFresh } from './utils/random';
import {
  AdditionQuestion,
  GroupsQuestion,
  MultiplicationQuestion,
  PatternQuestion,
  SkipCountQuestion,
  SubtractionQuestion,
} from './components/questions';

const orderedKey = ({ a, b }) => `${a},${b}`;
// 2 × 5 and 5 × 2 feel like the same question
const unorderedKey = ({ a, b }) => `${Math.min(a, b)},${Math.max(a, b)}`;

/**
 * Every game, in home-screen order.
 *
 * id        key for saved progress (don't rename: it would lose the kids' stars)
 * generate  (level) => question; always has an `answer`
 * keyOf     two questions with the same key count as a repeat
 * Question  draws the question; it must fit above the number pad on a small phone
 * solution  shown after an answer
 */
export const MODES = [
  {
    id: 'addition',
    label: 'Addition',
    icon: '➕',
    theme: {
      tile: 'from-red-500 to-red-700 border-red-400',
      page: 'from-red-600 to-red-700',
      answer: 'text-red-600 bg-red-100',
      stat: 'text-red-400',
    },
    generate: generateAddition,
    keyOf: orderedKey,
    Question: AdditionQuestion,
    speech: ({ a, b }) => `What is ${a} plus ${b}?`,
    solution: ({ a, b, answer }) => `${a} + ${b} = ${answer}`,
  },
  {
    id: 'subtraction',
    label: 'Subtraction',
    icon: '➖',
    theme: {
      tile: 'from-blue-500 to-blue-700 border-blue-400',
      page: 'from-blue-600 to-blue-700',
      answer: 'text-blue-600 bg-blue-100',
      stat: 'text-blue-400',
    },
    generate: generateSubtraction,
    keyOf: orderedKey,
    Question: SubtractionQuestion,
    speech: ({ a, b }) => `What is ${a} minus ${b}?`,
    solution: ({ a, b, answer }) => `${a} − ${b} = ${answer}`,
  },
  {
    id: 'longaddition',
    label: 'Big Addition',
    icon: '🧮',
    theme: {
      tile: 'from-teal-600 to-teal-800 border-teal-400',
      page: 'from-teal-600 to-teal-700',
      answer: 'text-teal-700 bg-teal-100',
      stat: 'text-teal-400',
    },
    generate: generateLongAddition,
    keyOf: orderedKey,
    // Worked out column by column, so Play uses LongAddition instead of a Question
    speech: ({ a, b }) => `What is ${a} plus ${b}?`,
    solution: ({ a, b, answer }) => `${a} + ${b} = ${answer}`,
  },
  {
    id: 'multiplication',
    label: 'Multiply',
    icon: '✖️',
    theme: {
      tile: 'from-yellow-600 to-yellow-800 border-yellow-400',
      page: 'from-yellow-700 to-yellow-800',
      answer: 'text-yellow-700 bg-yellow-100',
      stat: 'text-yellow-400',
    },
    generate: generateMultiplication,
    keyOf: unorderedKey,
    Question: MultiplicationQuestion,
    speech: ({ a, b }) => `What is ${a} times ${b}?`,
    solution: ({ a, b, answer }) => `${a} × ${b} = ${answer}`,
  },
  {
    id: 'groups',
    label: 'Groups',
    icon: '🍕',
    theme: {
      tile: 'from-green-600 to-green-800 border-green-400',
      page: 'from-green-600 to-green-700',
      answer: 'text-green-700 bg-green-100',
      stat: 'text-green-400',
    },
    generate: generateGroups,
    keyOf: orderedKey,
    Question: GroupsQuestion,
    speech: ({ a, b }) => `${a} groups of ${b}. How many in all?`,
    solution: ({ a, b, answer }) => `${a} × ${b} = ${answer}`,
  },
  {
    id: 'skipcount',
    label: 'Skip Count',
    icon: '🔢',
    theme: {
      tile: 'from-purple-500 to-purple-700 border-purple-400',
      page: 'from-purple-600 to-purple-700',
      answer: 'text-purple-600 bg-purple-100',
      stat: 'text-purple-400',
    },
    generate: generateSkipCount,
    keyOf: ({ sequence, missing }) => `${sequence}:${missing}`,
    Question: SkipCountQuestion,
    speech: ({ by }) => `Count by ${by}s. What number is missing?`,
    solution: ({ sequence, missing }) =>
      sequence.map((n, i) => (i === missing ? `[${n}]` : n)).join(', '),
  },
  {
    id: 'patterns',
    label: 'Patterns',
    icon: '🔮',
    theme: {
      tile: 'from-orange-600 to-orange-800 border-orange-300',
      page: 'from-orange-600 to-orange-700',
      answer: 'text-orange-700 bg-orange-100',
      stat: 'text-orange-400',
    },
    generate: generatePattern,
    keyOf: ({ pattern }) => `${pattern}`,
    Question: PatternQuestion, // has `options`, so Play shows choices, not a number pad
    speech: ({ pattern }) => `${pattern.join(', ')}. What comes next?`,
    solution: ({ pattern, answer }) => [...pattern, answer].join(', '),
  },
];

/**
 * The Number Trail has its own steps and screens (see data/trail.js), so it isn't
 * in MODES. Its answers, points and stars are saved under this id.
 */
export const TRAIL = {
  id: 'trail',
  label: 'Number Trail',
  icon: '👣',
  theme: {
    tile: 'from-pink-600 to-pink-800 border-pink-300',
    page: 'from-pink-700 to-pink-800',
    answer: 'text-pink-700 bg-pink-100',
    stat: 'text-pink-400',
  },
  solution: trailSolution,
};

/** Everything that appears in the parent screens. */
export const ALL_GAMES = [TRAIL, ...MODES];

/** A question this player hasn't just seen. */
export const newQuestion = (mode, level) =>
  generateFresh(`${mode.id}:${level}`, () => mode.generate(level), mode.keyOf);

export const BADGES = { easy: '🥉', medium: '🥈', hard: '🥇' };

export const LEVEL_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];
