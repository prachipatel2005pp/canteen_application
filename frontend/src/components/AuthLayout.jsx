import { useEffect, useState } from "react";
import { Box, Stack, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RamenDiningIcon from "@mui/icons-material/RamenDining";
import LocalCafeIcon from "@mui/icons-material/LocalCafe";
import BakeryDiningIcon from "@mui/icons-material/BakeryDining";
import IcecreamIcon from "@mui/icons-material/Icecream";
import LunchDiningIcon from "@mui/icons-material/LunchDining";

import Brand from "./Brand";
import useSpotlight from "../utils/spotlight";

const HIGHLIGHTS = [
  "Browse the live canteen menu with prices",
  "Build your bill and watch the total update",
  "Track every order from Pending to Completed"
];

// the word that swaps in the headline
const MEALS = ["lunch", "breakfast", "chai", "a snack"];

// decorative marks drifting behind the copy: icon, position, size, timing
const FLOATERS = [
  { Icon: RamenDiningIcon, top: "14%", left: "72%", size: 46, dur: 15, delay: 0 },
  { Icon: LocalCafeIcon, top: "62%", left: "80%", size: 34, dur: 18, delay: 1.6 },
  { Icon: BakeryDiningIcon, top: "78%", left: "18%", size: 40, dur: 16, delay: 3.1 },
  { Icon: IcecreamIcon, top: "30%", left: "8%", size: 30, dur: 20, delay: 0.9 },
  { Icon: LunchDiningIcon, top: "45%", left: "88%", size: 38, dur: 17, delay: 2.4 }
];

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function AuthLayout({ children }) {

  const spot = useSpotlight();
  const [mealIndex, setMealIndex] = useState(0);

  // Cycle the headline word. Held still when the OS asks for reduced motion.
  useEffect(() => {
    if (reduceMotion()) return undefined;

    const id = setInterval(
      () => setMealIndex((i) => (i + 1) % MEALS.length),
      2600
    );

    return () => clearInterval(id);
  }, []);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1.05fr 1fr" }
      }}
    >
      {/* ---------------- brand panel ---------------- */}
      <Box
        ref={spot.ref}
        onPointerMove={spot.onPointerMove}
        onPointerLeave={spot.onPointerLeave}
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          p: 6,
          position: "relative",
          overflow: "hidden",
          borderRight: 1,
          borderColor: "divider",
          background:
            "radial-gradient(760px 460px at 18% 8%, rgba(16,185,129,0.15), transparent 62%)," +
            "radial-gradient(620px 420px at 92% 92%, rgba(129,140,248,0.13), transparent 60%)"
        }}
      >
        {/* cursor spotlight */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: "var(--spot-opacity, 0)",
            transition: "opacity .35s ease",
            background:
              "radial-gradient(340px circle at var(--spot-x, 50%) var(--spot-y, 40%)," +
              "rgba(52,211,153,0.16), transparent 68%)"
          }}
        />

        {/* drifting food marks */}
        {FLOATERS.map(({ Icon, top, left, size, dur, delay }, i) => (
          <Box
            key={i}
            aria-hidden
            className="animate-drift"
            sx={{
              position: "absolute",
              top,
              left,
              color: "primary.light",
              opacity: 0.09,
              pointerEvents: "none",
              animationDuration: `${dur}s`,
              animationDelay: `${delay}s`
            }}
          >
            <Icon sx={{ fontSize: size }} />
          </Box>
        ))}

        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Box className="animate-fade-up">
            <Brand size={40} />
          </Box>
        </Box>

        <Box sx={{ maxWidth: 460, position: "relative", zIndex: 1 }}>
          <Typography
            variant="h3"
            className="animate-fade-up"
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.03em",
              animationDelay: "80ms"
            }}
          >
            Order{" "}
            <Box
              component="span"
              sx={{
                display: "inline-block",
                minWidth: "3.2em",
                perspective: "600px"
              }}
            >
              <Box
                key={mealIndex}
                component="span"
                className="animate-word"
                sx={{ display: "inline-block", color: "primary.light" }}
              >
                {MEALS[mealIndex]}
              </Box>
            </Box>
            <br />
            without the queue.
          </Typography>

          <Typography
            color="text.secondary"
            className="animate-fade-up"
            sx={{ mt: 2, mb: 4, animationDelay: "160ms" }}
          >
            One place for the canteen team to manage the menu and for everyone
            else to order and keep track of their bills.
          </Typography>

          <Stack spacing={1}>
            {HIGHLIGHTS.map((line, i) => (
              <Box
                key={line}
                className="animate-fade-up"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 1.5,
                  py: 1.25,
                  borderRadius: 2,
                  border: "1px solid transparent",
                  animationDelay: `${240 + i * 90}ms`,
                  transition:
                    "transform .22s cubic-bezier(.22,1,.36,1), background-color .22s, border-color .22s",
                  "&:hover": {
                    transform: "translateX(6px)",
                    bgcolor: "rgba(148,163,184,0.06)",
                    borderColor: "rgba(16,185,129,0.28)"
                  },
                  "&:hover .tick": {
                    transform: "scale(1.18)",
                    color: "primary.light"
                  }
                }}
              >
                <CheckCircleIcon
                  className="tick"
                  sx={{
                    fontSize: 19,
                    color: "primary.main",
                    flexShrink: 0,
                    transition:
                      "transform .25s cubic-bezier(.34,1.56,.64,1), color .2s"
                  }}
                />
                <Typography variant="body2" color="text.secondary">
                  {line}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>

        <Typography
          variant="caption"
          color="text.disabled"
          className="animate-fade-up"
          sx={{ position: "relative", zIndex: 1, animationDelay: "520ms" }}
        >
          © {new Date().getFullYear()} Canteen Management System
        </Typography>
      </Box>

      {/* ---------------- form panel ---------------- */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 2, sm: 4, md: 5 }
        }}
      >
        <Box
          className="animate-fade-up"
          sx={{ width: "100%", maxWidth: 400, animationDelay: "120ms" }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
