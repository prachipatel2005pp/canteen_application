import { useEffect, useRef, useState } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Eases a number towards `value` so totals and counters roll rather than snap.
 * Returns the current in-between number.
 */
export default function useCountUp(value, duration = 520) {

  const target = Number(value) || 0;

  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);
  const frameRef = useRef(null);

  useEffect(() => {
    const from = currentRef.current;

    if (from === target) return undefined;

    if (prefersReducedMotion()) {
      currentRef.current = target;
      setDisplay(target);
      return undefined;
    }

    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const next = from + (target - from) * eased;

      currentRef.current = next;
      setDisplay(next);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration]);

  return display;
}
