import { useCallback, useEffect, useRef } from "react";

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Cursor-tracked "torch light" glow.
 *
 * Spread the returned handlers onto an element and give it `spotlightSx()`.
 * Pointer position is written straight to CSS custom properties inside a
 * requestAnimationFrame, so moving the mouse never triggers a React render —
 * that matters when a dozen cards are wired up at once.
 */
export default function useSpotlight() {

  const ref = useRef(null);
  const frameRef = useRef(null);

  const onPointerMove = useCallback((e) => {
    const el = ref.current;
    if (!el || reduceMotion()) return;

    if (frameRef.current) cancelAnimationFrame(frameRef.current);

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    frameRef.current = requestAnimationFrame(() => {
      el.style.setProperty("--spot-x", `${x}px`);
      el.style.setProperty("--spot-y", `${y}px`);
      el.style.setProperty("--spot-opacity", "1");
    });
  }, []);

  const onPointerLeave = useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    ref.current?.style.setProperty("--spot-opacity", "0");
  }, []);

  useEffect(
    () => () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    },
    []
  );

  return { ref, onPointerMove, onPointerLeave };
}

/**
 * The glow layer itself. Painted behind the element's own content (direct
 * children are lifted to z-index 1) so it never washes out text.
 */
export function spotlightSx({
  size = 300,
  color = "rgba(52, 211, 153, 0.16)",
  edge = "70%"
} = {}) {
  return {
    position: "relative",
    isolation: "isolate",
    "&::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      pointerEvents: "none",
      zIndex: 0,
      opacity: "var(--spot-opacity, 0)",
      transition: "opacity .28s ease",
      background: `radial-gradient(${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${color}, transparent ${edge})`
    },
    "& > *": { position: "relative", zIndex: 1 }
  };
}
