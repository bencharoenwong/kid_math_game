import { useState, useEffect } from 'react';

/** A saved value, or null if there isn't a readable one. */
export function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    console.warn(`Error reading localStorage key "${key}":`, error);
    return null;
  }
}

/** Like useState, but saved on the device between visits. The initial value can be a function. */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(
    () => readStored(key) ?? (typeof initialValue === 'function' ? initialValue() : initialValue)
  );

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Error writing localStorage key "${key}":`, error);
    }
  }, [key, value]);

  return [value, setValue];
}
