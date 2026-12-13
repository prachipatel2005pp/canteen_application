import { useEffect, useState } from "react";
import { Fab, Tooltip, Zoom } from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

/**
 * Appears once the page is scrolled far enough to be worth jumping back.
 * `offset` lifts it clear of the phone checkout bar when that is showing.
 */
export default function ScrollTopButton({ offset = false }) {

  const [show, setShow] = useState(false);

  useEffect(() => {
    let frame = null;

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        setShow(window.scrollY > 420);
        frame = null;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <Zoom in={show}>
      <Tooltip title="Back to top" placement="left">
        <Fab
          size="small"
          color="primary"
          onClick={toTop}
          aria-label="Back to top"
          sx={{
            position: "fixed",
            right: { xs: 16, md: 24 },
            // Desktop toasts land bottom-right, so sit above them or they
            // swallow the click for their whole duration. On phones toasts come
            // from the top, and the only thing to clear is the bill bar.
            bottom: offset ? { xs: 96, md: 88 } : { xs: 24, md: 88 },
            zIndex: (t) => t.zIndex.appBar - 1,
            boxShadow: "0 10px 24px -10px rgba(16,185,129,0.8)"
          }}
        >
          <KeyboardArrowUpIcon />
        </Fab>
      </Tooltip>
    </Zoom>
  );
}
