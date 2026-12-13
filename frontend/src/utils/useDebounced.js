import { useEffect, useState } from "react";

/**
 * Returns `value` after it has stopped changing for `delay` ms. Keeps a
 * keystroke from re-filtering (and re-rendering) the whole list on every letter.
 */
export default function useDebounced(value, delay = 200) {

  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return settled;
}
