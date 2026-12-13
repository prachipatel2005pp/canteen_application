/**
 * Hover treatment shared by every card and panel: the border picks up the
 * accent and a shadow lifts it off the page.
 *
 * `lift` also raises the card — right for small tiles, wrong for a full-width
 * table panel, which shouldn't jump under the cursor.
 */
export function interactiveCardSx({ lift = false } = {}) {
  return {
    transition:
      "transform .25s cubic-bezier(.22,1,.36,1), border-color .22s, box-shadow .25s",

    "&:hover": {
      borderColor: "rgba(16,185,129,0.45)",
      boxShadow:
        "0 16px 34px -18px rgba(0,0,0,0.8), 0 0 0 1px rgba(16,185,129,0.14)",
      ...(lift ? { transform: "translateY(-4px)" } : null)
    }
  };
}

/**
 * Treatment for the main submit button on a form: lifts on hover with an
 * emerald glow, presses in on click, and a light sheen sweeps across.
 *
 * The sheen sits at z-index -1 inside an isolated stacking context, so it
 * passes *behind* the label and never washes out the text mid-sweep.
 */
export function primaryActionSx() {
  return {
    py: 1.25,
    position: "relative",
    overflow: "hidden",
    isolation: "isolate",
    transition: "transform .18s, box-shadow .22s",

    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 10px 24px -10px rgba(16,185,129,0.7)"
    },

    "&:active": { transform: "scale(.985)" },

    // a disabled button (mid-submit) should sit still
    "&.Mui-disabled": {
      transform: "none",
      boxShadow: "none"
    },

    "&::after": {
      content: '""',
      position: "absolute",
      top: 0,
      bottom: 0,
      left: "-60%",
      width: "45%",
      zIndex: -1,
      background:
        "linear-gradient(100deg, transparent, rgba(255,255,255,0.30), transparent)",
      transform: "skewX(-18deg)",
      transition: "left .55s ease"
    },

    "&:hover:not(.Mui-disabled)::after": { left: "115%" }
  };
}
