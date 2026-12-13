import { Card } from "@mui/material";
import useSpotlight, { spotlightSx } from "../utils/spotlight";
import { interactiveCardSx } from "../utils/styles";

/**
 * A Card that lights up under the cursor and responds to hover.
 *
 * `hover`:
 *   "lift"  — accent border, shadow, and the card raises (small tiles)
 *   "glow"  — accent border and shadow only (wide panels and tables)
 *   false   — no hover treatment
 *
 * `glow` tunes the spotlight radius/colour; everything else passes to Card.
 */
export default function SpotlightCard({
  children,
  glow,
  hover = "glow",
  sx,
  ...rest
}) {

  const { ref, onPointerMove, onPointerLeave } = useSpotlight();

  const hoverSx = hover
    ? interactiveCardSx({ lift: hover === "lift" })
    : null;

  return (
    <Card
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      sx={{ ...spotlightSx(glow), ...hoverSx, ...sx }}
      {...rest}
    >
      {children}
    </Card>
  );
}
