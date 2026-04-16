import { useState, useEffect } from "react";

/**
 * Debounces a value by the specified delay (ms).
 * Used for search input to avoid making API calls on every keystroke.
 * PRD: search debounce 300ms
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
