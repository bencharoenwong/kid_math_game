/** True for a plain object: not null and not a list. */
export const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
