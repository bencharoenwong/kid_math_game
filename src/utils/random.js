/** Random whole number from min to max, inclusive. */
export const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export const pickRandom = (items) => items[randomInt(0, items.length - 1)];

const KEEP_AFTER_RESET = 3;
const MAX_REMEMBERED = 60;
const seenByPool = new Map();

/**
 * Call `generate` until it gives a question not yet seen in this pool.
 * Once the pool is used up, start over, still avoiding the last few questions.
 */
export function generateFresh(pool, generate, keyOf) {
  let seen = seenByPool.get(pool) || [];
  let question;
  for (let tries = 0; tries < 400; tries++) {
    if (tries === 200) seen = seen.slice(-KEEP_AFTER_RESET);
    question = generate();
    if (!seen.includes(keyOf(question))) break;
  }
  seenByPool.set(pool, [...seen, keyOf(question)].slice(-MAX_REMEMBERED));
  return question;
}
