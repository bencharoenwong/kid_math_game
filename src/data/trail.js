import { generateFresh, pickRandom, randomInt } from '../utils/random';

/**
 * The Number Trail: small steps in order, each building on the ones before.
 * Every question is generated here; none is copied from a workbook.
 *
 * id     key for saved progress (don't rename: it would lose the kids' steps)
 * make   () => question: { text, say?, answer, options?, show?, hint }
 *          text  what the child reads; "?" marks the missing number
 *          show  picture that is always visible
 *          hint  picture shown after a miss or on request
 *        Pictures are { type, ... }, drawn by TrailPicture.
 */

const dots = (groups, crossed = 0) => ({ type: 'dots', groups, crossed });
const line = (start, change) => ({ type: 'line', start, change });
const blocks = (...numbers) => ({ type: 'blocks', numbers });
const words = (text) => ({ type: 'words', text });

const plus = (a, b, extra) => ({ text: `${a} + ${b} = ?`, say: `What is ${a} plus ${b}?`, answer: a + b, ...extra });
const minus = (a, b, extra) => ({ text: `${a} − ${b} = ?`, say: `What is ${a} minus ${b}?`, answer: a - b, ...extra });

const count = (min, max) => () => {
  const n = randomInt(min, max);
  return {
    text: 'How many turtles?',
    answer: n,
    show: dots([n]),
    hint: words(n > 10 ? 'The full box is 10. Count on from 10.' : 'Touch each turtle once and count out loud.'),
  };
};

const addUpTo = (min, max) => () => {
  const whole = randomInt(min, max);
  const a = randomInt(1, whole - 1);
  return plus(a, whole - a, { hint: dots([a, whole - a]) });
};

/** Crosses ten: fill the first box of ten, then add what is left. */
const addPastTen = () => {
  const a = randomInt(6, 9);
  const b = randomInt(11 - a, 9);
  return plus(a, b, { hint: dots([a, b]) });
};

const takePastTen = () => {
  const a = randomInt(11, 17);
  const b = randomInt(a - 9, 9);
  return minus(a, b, { hint: line(a, -b) });
};

export const TRAIL_STEPS = [
  { id: 'count-5', label: 'Count to 5', make: count(1, 5) },
  { id: 'count-10', label: 'Count to 10', make: count(4, 10) },
  {
    id: 'next',
    label: 'What’s next?',
    make: () => {
      const n = randomInt(1, 8);
      return { text: `${n}, ${n + 1}, ?`, say: `${n}, ${n + 1}. What comes next?`, answer: n + 2, hint: line(n + 1, 1) };
    },
  },
  { id: 'count-20', label: 'Count to 20', make: count(11, 20) },
  {
    id: 'more',
    label: 'Which is more?',
    make: () => {
      const a = randomInt(1, 10);
      const b = ((a - 1 + randomInt(1, 9)) % 10) + 1;
      return {
        text: 'Which is more?',
        say: `Which is more, ${a} or ${b}?`,
        answer: Math.max(a, b),
        options: [a, b],
        hint: { type: 'rows', rows: [a, b] },
      };
    },
  },
  {
    id: 'add-1-2',
    label: 'Add 1 or 2',
    make: () => {
      const a = randomInt(1, 8);
      const b = randomInt(1, 2);
      return plus(a, b, { show: dots([a, b]), hint: line(a, b) });
    },
  },
  { id: 'add-5', label: 'Add up to 5', make: addUpTo(2, 5) },
  {
    id: 'take-1-2',
    label: 'Take 1 or 2',
    make: () => {
      const a = randomInt(3, 10);
      const b = randomInt(1, 2);
      return minus(a, b, { show: dots([a], b), hint: line(a, -b) });
    },
  },
  { id: 'add-10', label: 'Add up to 10', make: addUpTo(6, 10) },
  {
    id: 'take-10',
    label: 'Take up to 10',
    make: () => {
      const a = randomInt(4, 10);
      const b = randomInt(1, a - 1);
      return minus(a, b, { hint: dots([a], b) });
    },
  },
  {
    id: 'ten-friends',
    label: 'Friends of 10',
    make: () => {
      const a = randomInt(1, 9);
      return { text: `${a} + ? = 10`, say: `${a} plus what makes 10?`, answer: 10 - a, hint: dots([a]) };
    },
  },
  { id: 'add-20', label: 'Add past 10', make: addPastTen },
  { id: 'take-20', label: 'Take past 10', make: takePastTen },
  { id: 'mix-20', label: 'Mix it up', make: () => pickRandom([addPastTen, takePastTen])() },
  {
    id: 'tens-ones',
    label: 'Tens and ones',
    make: () => {
      const tens = randomInt(1, 9);
      const ones = randomInt(1, 9);
      const n = tens * 10 + ones;
      return {
        text: `${tens} ${tens === 1 ? 'ten' : 'tens'}, ${ones} ${ones === 1 ? 'one' : 'ones'} = ?`,
        answer: n,
        show: blocks(n),
        hint: words(tens === 1 ? 'The tall stick is 10. Count on from 10.' : `Count the tall sticks by tens: 10, 20… Then add ${ones}.`),
      };
    },
  },
  {
    id: 'whole-tens',
    label: 'Add, take tens',
    make: () => {
      const a = randomInt(2, 8);
      if (randomInt(0, 1)) {
        const b = randomInt(1, 9 - a);
        return plus(a * 10, b * 10, { hint: blocks(a * 10, b * 10) });
      }
      const b = randomInt(1, a - 1);
      return minus(a * 10, b * 10, { hint: words(`${a} tens take away ${b}. How many tens are left?`) });
    },
  },
  {
    id: 'add-ones',
    label: 'Big plus small',
    make: () => {
      const a = randomInt(1, 8) * 10 + randomInt(1, 9);
      const b = randomInt(2, 9);
      return plus(a, b, { hint: blocks(a, b) });
    },
  },
  {
    id: 'add-100',
    label: 'Add up to 100',
    make: () => {
      const a = randomInt(11, 78);
      const b = randomInt(11, 99 - a);
      return plus(a, b, { hint: blocks(a, b) });
    },
  },
  {
    id: 'take-100',
    label: 'Take up to 100',
    make: () => {
      const a = randomInt(31, 99);
      const b = randomInt(11, a - 10);
      const tens = b - (b % 10);
      return minus(a, b, {
        hint: words(b % 10 ? `First ${a} − ${tens} = ${a - tens}. Then take away ${b % 10}.` : 'Take away the tens. The ones stay the same.'),
      });
    },
  },
  {
    id: 'skip-count',
    label: 'Skip count',
    make: () => {
      const by = pickRandom([2, 5, 10]);
      const n = randomInt(1, 7) * by;
      const shown = [n, n + by, n + 2 * by].join(', ');
      return { text: `${shown}, ?`, say: `${shown}. What comes next?`, answer: n + 3 * by, hint: words(`Each jump is ${by}.`) };
    },
  },
  {
    id: 'groups',
    label: 'Equal groups',
    make: () => {
      const groups = randomInt(2, 5);
      const each = randomInt(2, 5);
      return {
        text: `${groups} groups of ${each} = ?`,
        answer: groups * each,
        show: { type: 'rows', rows: Array(groups).fill(each) },
        hint: words(`Add: ${Array(groups).fill(each).join(' + ')}`),
      };
    },
  },
  {
    id: 'times',
    label: 'Times 2, 5, 10',
    make: () => {
      const by = pickRandom([2, 5, 10]);
      const n = randomInt(2, 10);
      return { text: `${n} × ${by} = ?`, say: `What is ${n} times ${by}?`, answer: n * by, hint: words(`Count by ${by}s, ${n} times: ${by}, ${by * 2}…`) };
    },
  },
];

export const WALK_LENGTH = 10;
export const PASS_SCORE = 9; // right first time, without a clue
export const WALKS_TO_PASS = 2; // in a row
const HARD_SCORE = 5;
const REVIEW_AT = [3, 7]; // questions that come from one of the four steps before
const FIRST_STEP = { easy: 'count-5', medium: 'add-10', hard: 'add-20' }; // by the hero's starting level

export const stepIndex = (id) => TRAIL_STEPS.findIndex((step) => step.id === id);
const keyOf = ({ text, options, answer }) => `${text}|${options ?? ''}|${answer}`;
const freshQuestion = (step) => generateFresh(`trail:${step.id}`, step.make, keyOf);

/** Shown worked out before a new step. */
export const makeExample = (id) => freshQuestion(TRAIL_STEPS[stepIndex(id)]);

export function makeWalk(id) {
  const index = stepIndex(id);
  return Array.from({ length: WALK_LENGTH }, (_, i) =>
    freshQuestion(TRAIL_STEPS[index > 0 && REVIEW_AT.includes(i) ? randomInt(Math.max(0, index - 4), index - 1) : index])
  );
}

/** The question with its answer filled in, for the answer log. */
export const trailSolution = ({ text, options, answer }) => {
  if (options) return `${text} ${options.join(' or ')}: ${answer}`;
  return /\w\?$/.test(text) ? `${text} ${answer}` : text.replace('?', answer);
};

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isCount = (value) => Number.isInteger(value) && value >= 0;

/** Saved trail progress with missing or damaged parts left out. */
export function readTrail(saved) {
  const { current, steps } = isObject(saved) ? saved : {};
  return {
    current: stepIndex(current) >= 0 ? current : null,
    steps: Object.fromEntries(
      TRAIL_STEPS.filter(({ id }) => isObject(steps) && isObject(steps[id])).map(({ id }) => {
        const { walks, good, passed } = steps[id];
        return [id, { walks: isCount(walks) ? walks : 0, good: isCount(good) ? good : 0, passed: passed === true }];
      })
    ),
  };
}

/** { current, steps }: until a step is passed, `current` follows the hero's starting level. */
export function getTrail({ trail, startLevel }) {
  const { current, steps } = readTrail(trail);
  return { current: current ?? FIRST_STEP[startLevel] ?? TRAIL_STEPS[0].id, steps };
}

/** Add a finished walk. Passing a step moves the trail on; nothing moves it back. */
export function finishWalk(progress, id, score) {
  const { current, steps } = getTrail(progress);
  const old = steps[id] ?? { walks: 0, good: 0, passed: false };
  const good = score >= PASS_SCORE ? old.good + 1 : 0;
  const passed = old.passed || good >= WALKS_TO_PASS;
  const next = passed && stepIndex(id) >= stepIndex(current) && TRAIL_STEPS[stepIndex(id) + 1];
  return {
    current: next ? next.id : progress.trail?.current ?? null,
    steps: { ...steps, [id]: { walks: old.walks + 1, good, passed } },
  };
}

/** What to say, and which step to offer, after a walk. */
export function walkResult(id, score, { good, passed }) {
  const index = stepIndex(id);
  if (passed && score > HARD_SCORE) {
    const next = TRAIL_STEPS[index + 1];
    return next ? { message: 'You know this step!', next } : { message: 'You reached the end of the trail!' };
  }
  if (good > 0) return { message: 'Great walk! One more like that to move on.' };
  if (score <= HARD_SCORE && index > 0) return { message: 'Tricky! Want an easier step?', next: TRAIL_STEPS[index - 1] };
  return { message: 'Good practice! Each walk makes it easier.' };
}
